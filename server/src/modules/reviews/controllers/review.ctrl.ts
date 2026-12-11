import { ReviewServ } from "@modules/reviews/services/review.serv";
import { sendCreated, sendOk } from "@utils/server/response";
import type { Request, Response } from "express";

type SlugReq = Request<{ slug: string }>;

export const ReviewCtrl = {
	index: async (req: SlugReq, res: Response) => {
		const page = await ReviewServ.list(req.params.slug, req.query);
		return sendOk(res, { data: page.rows, meta: page.meta });
	},
	store: async (req: SlugReq, res: Response) => {
		const { review, isApproved } = await ReviewServ.create(req.params.slug, req.body);
		return sendCreated(res, {
			data: review,
			message: isApproved
				? "Thank you, your review is live."
				: "Thank you, your review will appear once it has been checked.",
		});
	},
};
