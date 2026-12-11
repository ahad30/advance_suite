import { SettingsServ } from "@modules/content/services/settings.serv";
import { SitemapServ } from "@modules/content/services/sitemap.serv";
import { sendOk } from "@utils/server/response";
import type { Request, Response } from "express";

export const SettingsCtrl = {
	public: async (_req: Request, res: Response) => sendOk(res, { data: await SettingsServ.publicSettings() }),
};

export const SitemapCtrl = {
	show: async (_req: Request, res: Response) => {
		const xml = await SitemapServ.sitemap();
		res.set("Cache-Control", "public, max-age=3600");
		return res.type("application/xml").send(xml);
	},
};
