import configs from "@configs/config";
import { logger } from "@libs/logger";
import { InquiryAttachmentModel } from "@models/index";
import { loadWholesaleRules } from "@modules/wholesale/rules";
import { NotFoundError, ValidationError } from "@utils/shared/app-errors";
import type { AttachmentMimeType } from "@utils/shared/constants";
import { createHash, randomUUID } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { Op } from "sequelize";

export interface PublicAttachment {
	id: string;
	name: string;
	type: AttachmentMimeType;
	size: number;
}

interface FileKind {
	mime: AttachmentMimeType;
	extensions: string[];
	matches: (head: Buffer) => boolean;
}

const startsWith = (head: Buffer, bytes: number[]) => bytes.every((b, i) => head[i] === b);

//? extension, declared type and leading bytes must all name the same kind; this catches renamed files, it is not a virus scan
const KINDS: FileKind[] = [
	{ mime: "application/pdf", extensions: [".pdf"], matches: (h) => startsWith(h, [0x25, 0x50, 0x44, 0x46, 0x2d]) },
	{ mime: "image/png", extensions: [".png"], matches: (h) => startsWith(h, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]) },
	{ mime: "image/jpeg", extensions: [".jpg", ".jpeg"], matches: (h) => startsWith(h, [0xff, 0xd8, 0xff]) },
];

const ABANDONED_AFTER_MS = 24 * 60 * 60 * 1000;

const attachmentDir = () => path.join(configs.PRIVATE_DIR, "inquiries");

/** Resolves a stored name inside the attachment folder, or null if it would escape it. */
export function attachmentPath(storedName: string): string | null {
	const root = path.resolve(attachmentDir());
	const full = path.resolve(root, storedName);
	return path.dirname(full) === root && /^[0-9a-f-]{36}\.(pdf|png|jpg)$/.test(storedName) ? full : null;
}

const cleanName = (name: string) =>
	[...path.basename(name.replace(/\\/g, "/"))]
		.filter((ch) => ch.charCodeAt(0) > 31 && ch.charCodeAt(0) !== 127)
		.join("")
		.slice(-200) || "file";

const toPublic = (a: InquiryAttachmentModel): PublicAttachment => ({
	id: a.id,
	name: a.originalName,
	type: a.mimeType,
	size: a.sizeBytes,
});

/** Works out what a file really is; rejects it unless its extension, declared type and content agree. */
export function detectKind(originalName: string, declaredType: string, content: Buffer): FileKind {
	const ext = path.extname(originalName).toLowerCase();
	const kind = KINDS.find((k) => k.extensions.includes(ext));
	const reject = (message: string) => new ValidationError({ message, errors: { file: [message] } });
	if (!kind) throw reject("Only PDF, PNG and JPEG files can be attached");
	if (declaredType !== kind.mime) throw reject("The file type does not match its name");
	if (!kind.matches(content.subarray(0, 16))) throw reject("The file's content is not a valid PDF, PNG or JPEG");
	return kind;
}

async function unattached(guestToken: string) {
	return InquiryAttachmentModel.findAll({
		where: { guestToken, inquiryId: null },
		order: [["createdAt", "ASC"]],
	});
}

/** POST /wholesale/attachments: stores one checked file under a random name outside the public folder. */
async function upload(
	guestToken: string,
	file: { originalname: string; mimetype: string; buffer: Buffer },
): Promise<PublicAttachment> {
	const { rules } = await loadWholesaleRules();
	const limits = rules.attachments;
	if (file.buffer.length === 0)
		throw new ValidationError({ message: "The file is empty", errors: { file: ["The file is empty"] } });
	if (file.buffer.length > limits.maxFileBytes) {
		const message = `Each file can be up to ${Math.floor(limits.maxFileBytes / (1024 * 1024))} MB`;
		throw new ValidationError({ message, errors: { file: [message] } });
	}
	const kind = detectKind(file.originalname, file.mimetype, file.buffer);
	const existing = await unattached(guestToken);
	if (existing.length >= limits.maxFiles) {
		const message = `Up to ${limits.maxFiles} files can be attached to one request`;
		throw new ValidationError({ message, errors: { file: [message] } });
	}
	const used = existing.reduce((sum, a) => sum + a.sizeBytes, 0);
	if (used + file.buffer.length > limits.maxTotalBytes) {
		const message = `Attachments can total up to ${Math.floor(limits.maxTotalBytes / (1024 * 1024))} MB`;
		throw new ValidationError({ message, errors: { file: [message] } });
	}

	const storedName = `${randomUUID()}.${kind.extensions[0].slice(1)}`;
	const full = attachmentPath(storedName);
	if (!full) throw new Error("attachment path escaped its folder");
	await fs.mkdir(path.dirname(full), { recursive: true });
	await fs.writeFile(full, file.buffer, { flag: "wx" });
	try {
		const row = await InquiryAttachmentModel.create({
			guestToken,
			inquiryId: null,
			originalName: cleanName(file.originalname),
			storedName,
			mimeType: kind.mime,
			sizeBytes: file.buffer.length,
			sha256: createHash("sha256").update(file.buffer).digest("hex"),
		});
		return toPublic(row);
	} catch (err) {
		await fs.unlink(full).catch(() => {});
		throw err;
	}
}

/** GET /wholesale/attachments: this browser's files that are not yet part of a submitted request. */
async function list(guestToken: string): Promise<PublicAttachment[]> {
	return (await unattached(guestToken)).map(toPublic);
}

async function removeFile(storedName: string) {
	const full = attachmentPath(storedName);
	if (!full) return;
	await fs.unlink(full).catch((err: NodeJS.ErrnoException) => {
		if (err.code !== "ENOENT") logger.warn({ err, storedName }, "could not delete attachment");
	});
}

/** DELETE /wholesale/attachments/:id: only the browser that uploaded a file can remove it, and only before it is submitted. */
async function remove(guestToken: string, id: string): Promise<void> {
	const row = /^[0-9a-f-]{36}$/i.test(id)
		? await InquiryAttachmentModel.findOne({ where: { id, guestToken, inquiryId: null } })
		: null;
	if (!row) throw new NotFoundError({ message: "Attachment not found" });
	await row.destroy();
	await removeFile(row.storedName);
}

/** Deletes files that were uploaded but never submitted within a day. */
async function cleanupAbandoned(now = new Date()): Promise<number> {
	const stale = await InquiryAttachmentModel.findAll({
		where: { inquiryId: null, createdAt: { [Op.lt]: new Date(now.getTime() - ABANDONED_AFTER_MS) } },
	});
	for (const row of stale) {
		await row.destroy();
		await removeFile(row.storedName);
	}
	return stale.length;
}

export const AttachmentServ = { upload, list, remove, cleanupAbandoned, unattached };
