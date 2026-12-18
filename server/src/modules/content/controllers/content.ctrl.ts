import { JournalServ } from "@modules/content/services/journal.serv";
import { NewsletterServ } from "@modules/content/services/newsletter.serv";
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

export const JournalCtrl = {
	index: async (req: Request, res: Response) => {
		const page = await JournalServ.list(req.query);
		return sendOk(res, { data: page.rows, meta: page.meta });
	},
	show: async (req: Request<{ slug: string }>, res: Response) => sendOk(res, { data: await JournalServ.show(req.params.slug) }),
};

export const NewsletterCtrl = {
	store: async (req: Request, res: Response) => {
		await NewsletterServ.subscribe(req.body);
		return sendOk(res, { data: null, message: "Thank you. You are on the list." });
	},
};
