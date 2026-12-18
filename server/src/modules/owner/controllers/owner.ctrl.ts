import { OverviewServ } from "@modules/owner/services/overview.serv";
import { PipelineServ } from "@modules/owner/services/pipeline.serv";
import { QuotationServ } from "@modules/owner/services/quotation.serv";
import { sendCreated, sendOk } from "@utils/server/response";
import type { Request, Response } from "express";

type ByRef = Request<{ reference: string }>;
type ById = Request<{ id: string }>;

export const OwnerCtrl = {
	overview: async (_req: Request, res: Response) => sendOk(res, { data: await OverviewServ.overview() }),
	inquiries: async (req: Request, res: Response) => sendOk(res, { data: await PipelineServ.list(req.query) }),
	inquiry: async (req: ByRef, res: Response) => sendOk(res, { data: await PipelineServ.detail(req.params.reference) }),
	move: async (req: ByRef, res: Response) =>
		sendOk(res, { data: await PipelineServ.move(req.params.reference, req.body), message: "Status updated" }),
	addNote: async (req: ByRef, res: Response) =>
		sendCreated(res, { data: await PipelineServ.addNote(req.params.reference, req.body), message: "Note added" }),
	followUp: async (req: ByRef, res: Response) =>
		sendOk(res, { data: await PipelineServ.setFollowUp(req.params.reference, req.body), message: "Follow-up saved" }),
	attachment: async (req: ById, res: Response) => {
		const file = await PipelineServ.attachment(req.params.id);
		res.type(file.type);
		return res.download(file.path, file.name);
	},
	createQuotation: async (req: ByRef, res: Response) =>
		sendCreated(res, { data: await QuotationServ.create(req.params.reference, req.body), message: "Draft saved" }),
	quotation: async (req: ById, res: Response) => sendOk(res, { data: await QuotationServ.show(req.params.id) }),
	updateQuotation: async (req: ById, res: Response) =>
		sendOk(res, { data: await QuotationServ.update(req.params.id, req.body), message: "Quotation saved" }),
	sendQuotation: async (req: ById, res: Response) =>
		sendOk(res, { data: await QuotationServ.send(req.params.id), message: "Marked as sent (simulated)" }),
};
