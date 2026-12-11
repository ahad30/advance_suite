import { CatalogServ } from "@modules/catalog/services/catalog.serv";
import { pageRequestFrom } from "@utils/db/paginate";
import { sendOk } from "@utils/server/response";
import type { Request, Response } from "express";

type SlugReq = Request<{ slug: string }>;

export const CategoryCtrl = {
	index: async (_req: Request, res: Response) => sendOk(res, { data: await CatalogServ.categories() }),
};

export const CollectionCtrl = {
	index: async (_req: Request, res: Response) => sendOk(res, { data: await CatalogServ.collections() }),
	show: async (req: SlugReq, res: Response) => sendOk(res, { data: await CatalogServ.collection(req.params.slug) }),
};

export const FabricCtrl = {
	index: async (req: Request, res: Response) => {
		const page = await CatalogServ.fabrics(req.query, pageRequestFrom(req.query));
		return sendOk(res, { data: page.rows, meta: page.meta });
	},
	show: async (req: SlugReq, res: Response) => sendOk(res, { data: await CatalogServ.fabric(req.params.slug) }),
};
