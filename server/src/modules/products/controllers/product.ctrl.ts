import { parseProductQuery } from "@modules/products/product-query";
import { FacetServ } from "@modules/products/services/facet.serv";
import { ProductServ, RELATED_DEFAULT, RELATED_MAX } from "@modules/products/services/product.serv";
import { parseSuggestQuery, SuggestServ } from "@modules/products/services/suggest.serv";
import { pageRequestFrom } from "@utils/db/paginate";
import { sendOk } from "@utils/server/response";
import type { Request, Response } from "express";

type SlugReq = Request<{ slug: string }>;

export const ProductCtrl = {
	index: async (req: Request, res: Response) => {
		const page = await ProductServ.list(parseProductQuery(req.query), pageRequestFrom(req.query));
		return sendOk(res, { data: page.rows, meta: page.meta });
	},
	facets: async (req: Request, res: Response) => sendOk(res, { data: await FacetServ.facets(parseProductQuery(req.query)) }),
	show: async (req: SlugReq, res: Response) => sendOk(res, { data: await ProductServ.detail(req.params.slug) }),
	related: async (req: SlugReq, res: Response) => {
		const { limit } = pageRequestFrom(req.query, { defaultLimit: RELATED_DEFAULT, maxLimit: RELATED_MAX });
		return sendOk(res, { data: await ProductServ.related(req.params.slug, limit) });
	},
	completeTheLook: async (req: SlugReq, res: Response) =>
		sendOk(res, { data: await ProductServ.completeTheLook(req.params.slug) }),
};

export const SearchCtrl = {
	suggest: async (req: Request, res: Response) =>
		sendOk(res, { data: await SuggestServ.suggest(parseSuggestQuery(req.query)) }),
};
