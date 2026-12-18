import sequelize from "@libs/db/connection";
import {
	BulkOrderInquiryModel,
	InquiryAttachmentModel,
	InquiryEventModel,
	InquiryLineModel,
	InquirySampleModel,
	QuotationLineModel,
	QuotationModel,
} from "@models/index";
import { attachmentPath } from "@modules/wholesale/services/attachment.serv";
import { NotFoundError } from "@utils/shared/app-errors";
import { INQUIRY_STATUSES, type InquiryStatus } from "@utils/shared/constants";
import { validate } from "@utils/validation/validate";
import { Op, type Transaction } from "sequelize";
import { z } from "zod";

export const CLOSED_STATUSES: InquiryStatus[] = ["won", "lost", "archived"];
const BOARD_LIMIT = 300;

export interface QuoteSummary {
	id: string;
	revision: number;
	status: string;
	currency: string;
	total: number;
}

const today = () => new Date().toISOString().slice(0, 10);

/** The newest revision that still counts (not superseded) for each inquiry. */
export async function latestQuotes(inquiryIds: string[], transaction?: Transaction): Promise<Map<string, QuoteSummary>> {
	const byInquiry = new Map<string, QuoteSummary>();
	if (!inquiryIds.length) return byInquiry;
	const rows = await QuotationModel.findAll({
		where: { inquiryId: inquiryIds, status: { [Op.ne]: "superseded" } },
		order: [["revision", "DESC"]],
		transaction,
	});
	for (const q of rows) {
		if (!byInquiry.has(q.inquiryId)) {
			byInquiry.set(q.inquiryId, {
				id: q.id,
				revision: q.revision,
				status: q.status,
				currency: q.currency,
				total: q.total,
			});
		}
	}
	return byInquiry;
}

export async function findInquiry(reference: string, transaction?: Transaction): Promise<BulkOrderInquiryModel> {
	const inquiry = await BulkOrderInquiryModel.findOne({ where: { reference }, transaction });
	if (!inquiry) throw new NotFoundError({ message: "Inquiry not found" });
	return inquiry;
}

export const ownerEvent = (
	inquiryId: string,
	fields: {
		type: "status_changed" | "note" | "follow_up" | "quotation";
		fromStatus?: string;
		toStatus?: string;
		note?: string;
	},
	transaction: Transaction,
) =>
	InquiryEventModel.create(
		{
			inquiryId,
			type: fields.type,
			fromStatus: fields.fromStatus ?? null,
			toStatus: fields.toStatus ?? null,
			actorRole: "owner",
			note: fields.note ?? null,
		},
		{ transaction },
	);

const listQuery = z.object({
	status: z.enum(INQUIRY_STATUSES).optional(),
	q: z.string().trim().max(120).optional(),
});

async function list(raw: unknown) {
	const { status, q } = validate(listQuery, raw);
	const where: Record<string | symbol, unknown> = {};
	if (status) where.status = status;
	if (q) {
		const like = `%${q.replace(/[%_\\]/g, "\\$&")}%`;
		where[Op.or] = [{ reference: { [Op.iLike]: like } }, { company: { [Op.iLike]: like } }, { email: { [Op.iLike]: like } }];
	}
	const rows = await BulkOrderInquiryModel.findAll({ where, order: [["createdAt", "DESC"]], limit: BOARD_LIMIT });
	const quotes = await latestQuotes(rows.map((r) => r.id));
	return rows.map((r) => ({
		reference: r.reference,
		requestType: r.requestType,
		company: r.company,
		contactName: r.contactName,
		country: r.country,
		businessType: r.businessType,
		status: r.status,
		totalPieces: r.quantity,
		currency: r.currency,
		deadline: r.deadline,
		nextFollowUpAt: r.nextFollowUpAt,
		followUpDue: Boolean(r.nextFollowUpAt && r.nextFollowUpAt <= today() && !CLOSED_STATUSES.includes(r.status)),
		source: r.utmSource,
		isDemo: r.isDemo,
		createdAt: r.createdAt,
		latestQuote: quotes.get(r.id) ?? null,
	}));
}

async function detail(reference: string) {
	const inquiry = await BulkOrderInquiryModel.findOne({
		where: { reference },
		include: [
			{ model: InquiryLineModel, as: "lines" },
			{ model: InquirySampleModel, as: "samples" },
			{ model: InquiryAttachmentModel, as: "attachments" },
			{ model: InquiryEventModel, as: "events" },
			{ model: QuotationModel, as: "quotations", include: [{ model: QuotationLineModel, as: "lines" }] },
		],
		order: [
			[{ model: InquiryLineModel, as: "lines" }, "position", "ASC"],
			[{ model: InquiryEventModel, as: "events" }, "createdAt", "DESC"],
			[{ model: QuotationModel, as: "quotations" }, "revision", "DESC"],
			[{ model: QuotationModel, as: "quotations" }, { model: QuotationLineModel, as: "lines" }, "position", "ASC"],
		],
	});
	if (!inquiry) throw new NotFoundError({ message: "Inquiry not found" });
	const json = inquiry.toJSON() as unknown as Record<string, unknown> & {
		attachments: InquiryAttachmentModel[];
	};
	return {
		...json,
		guestToken: undefined,
		idempotencyKey: undefined,
		attachments: json.attachments.map((a) => ({
			id: a.id,
			name: a.originalName,
			type: a.mimeType,
			size: a.sizeBytes,
		})),
	};
}

const moveSchema = z.object({
	status: z.enum(INQUIRY_STATUSES, { error: "Choose a status" }),
	note: z.preprocess((v) => (typeof v === "string" && !v.trim() ? undefined : v), z.string().trim().max(1000).optional()),
});

async function move(reference: string, raw: unknown) {
	const { status, note } = validate(moveSchema, raw);
	await sequelize.transaction(async (transaction) => {
		const inquiry = await findInquiry(reference, transaction);
		if (inquiry.status === status) return;
		await ownerEvent(inquiry.id, { type: "status_changed", fromStatus: inquiry.status, toStatus: status, note }, transaction);
		await inquiry.update({ status }, { transaction });
	});
	return detail(reference);
}

const noteSchema = z.object({
	note: z.string({ error: "Write a note" }).trim().min(1, "Write a note").max(2000, "Notes are limited to 2000 characters"),
});

async function addNote(reference: string, raw: unknown) {
	const { note } = validate(noteSchema, raw);
	await sequelize.transaction(async (transaction) => {
		const inquiry = await findInquiry(reference, transaction);
		await ownerEvent(inquiry.id, { type: "note", note }, transaction);
	});
	return detail(reference);
}

const followUpSchema = z.object({
	date: z.union([z.iso.date("Enter a valid date"), z.null()], { error: "Enter a valid date" }),
});

async function setFollowUp(reference: string, raw: unknown) {
	const { date } = validate(followUpSchema, raw);
	await sequelize.transaction(async (transaction) => {
		const inquiry = await findInquiry(reference, transaction);
		if (inquiry.nextFollowUpAt === date) return;
		await ownerEvent(
			inquiry.id,
			{ type: "follow_up", note: date ? `Follow up on ${date}` : "Follow-up cleared" },
			transaction,
		);
		await inquiry.update({ nextFollowUpAt: date }, { transaction });
	});
	return detail(reference);
}

async function attachment(id: string) {
	const row = z.uuid().safeParse(id).success ? await InquiryAttachmentModel.findByPk(id) : null;
	const full = row?.inquiryId ? attachmentPath(row.storedName) : null;
	if (!row || !full) throw new NotFoundError({ message: "File not found" });
	return { path: full, name: row.originalName, type: row.mimeType };
}

export const PipelineServ = { list, detail, move, addNote, setFollowUp, attachment };
