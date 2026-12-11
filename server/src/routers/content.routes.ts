import { RootCtrl } from "@modules/root.ctrl";
import { Router } from "express";

const { SettingsCtrl, SitemapCtrl } = RootCtrl;
const contentR: Router = Router();

contentR.get("/settings/public", SettingsCtrl.public);
contentR.get("/sitemap.xml", SitemapCtrl.show);

export default contentR;
