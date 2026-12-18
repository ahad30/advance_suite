import { CategoryCtrl, CollectionCtrl, FabricCtrl } from "./catalog/controllers/catalog.ctrl";
import { JournalCtrl, NewsletterCtrl, SettingsCtrl, SitemapCtrl } from "./content/controllers/content.ctrl";
import { ProductCtrl, SearchCtrl } from "./products/controllers/product.ctrl";
import { ReviewCtrl } from "./reviews/controllers/review.ctrl";
import { HealthCtrl } from "./system/controllers/health.ctrl";

export const RootCtrl = {
	HealthCtrl,
	CategoryCtrl,
	CollectionCtrl,
	FabricCtrl,
	JournalCtrl,
	NewsletterCtrl,
	ProductCtrl,
	ReviewCtrl,
	SearchCtrl,
	SettingsCtrl,
	SitemapCtrl,
};
