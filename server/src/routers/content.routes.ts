import { newsletterLimiter } from "@middlewares/rate-limit.middleware";
import { RootCtrl } from "@modules/root.ctrl";
import { Router } from "express";

const { JournalCtrl, NewsletterCtrl, SettingsCtrl, SitemapCtrl } = RootCtrl;
const contentR: Router = Router();

contentR.get("/settings/public", SettingsCtrl.public);
contentR.get("/sitemap.xml", SitemapCtrl.show);
contentR.get("/journal", JournalCtrl.index);
contentR.get("/journal/:slug", JournalCtrl.show);
contentR.post("/newsletter", newsletterLimiter, NewsletterCtrl.store);

export default contentR;
