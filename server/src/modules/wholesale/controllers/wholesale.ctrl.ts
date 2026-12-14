import { AttachmentServ } from "@modules/wholesale/services/attachment.serv";
import { DraftServ } from "@modules/wholesale/services/draft.serv";
import { InquiryServ } from "@modules/wholesale/services/inquiry.serv";
import { loadWholesaleRules } from "@modules/wholesale/rules";
import { sendCreated, sendOk } from "@utils/server/response";
import { ValidationError } from "@utils/shared/app-errors";
import type { Request, Response } from "express";
import multer from "multer";

//? the size limit here is only a hard ceiling; the configured per-file limit is checked in the service
const HARD_LIMIT_BYTES = 50 * 1024 * 1024;
const receiveFile = multer({
	storage: multer.memoryStorage(),
	limits: { fileSize: HARD_LIMIT_BYTES, files: 1, fields: 0 },
}).single("file");

const readFile = (req: Request, res: Response) =>
	new Promise<Express.Multer.File>((resolve, reject) => {
		receiveFile(req, res, (err: unknown) => {
			if (err instanceof multer.MulterError) {
				const message = err.code === "LIMIT_FILE_SIZE" ? "The file is too large" : "Send one file in the `file` field";
				return reject(new ValidationError({ message, errors: { file: [message] } }));
			}
			if (err) return reject(err);
			if (!req.file) return reject(new ValidationError({ message: "Choose a file", errors: { file: ["Choose a file"] } }));
			resolve(req.file);
		});
	});

//* guestToken is always set on these routes: ensureGuestToken runs first wherever the handler needs it
const token = (req: Request) => req.guestToken as string;

export const WholesaleCtrl = {
	rules: async (_req: Request, res: Response) => {
		const data = await loadWholesaleRules();
		return sendOk(res, { data: { ...data, isDemo: true } });
	},
	showDraft: async (req: Request, res: Response) => sendOk(res, { data: await DraftServ.find(req.guestToken) }),
	saveDraft: async (req: Request, res: Response) => sendOk(res, { data: await DraftServ.save(token(req), req.body) }),
	discardDraft: async (req: Request, res: Response) => {
		await DraftServ.discard(req.guestToken);
		return sendOk(res, { data: null, message: "Draft discarded" });
	},
	listAttachments: async (req: Request, res: Response) =>
		sendOk(res, { data: req.guestToken ? await AttachmentServ.list(req.guestToken) : [] }),
	uploadAttachment: async (req: Request, res: Response) => {
		const file = await readFile(req, res);
		return sendCreated(res, { data: await AttachmentServ.upload(token(req), file) });
	},
	removeAttachment: async (req: Request<{ id: string }>, res: Response) => {
		await AttachmentServ.remove(req.guestToken ?? "", req.params.id);
		return sendOk(res, { data: null, message: "Attachment removed" });
	},
	submitInquiry: async (req: Request, res: Response) => {
		const receipt = await InquiryServ.submit(token(req), req.body);
		return receipt.duplicate
			? sendOk(res, { data: receipt, message: "This request was already received" })
			: sendCreated(res, { data: receipt, message: "Thank you. Your request has been received." });
	},
};
