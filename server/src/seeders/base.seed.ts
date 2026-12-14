import "@models/index";
import { CategoryModel, SettingModel, type SettingKey } from "@models/index";
import { DEFAULT_BULK_TIERS, DEFAULT_STUDIO_PRICING, DEFAULT_WHOLESALE_RULES } from "@modules/wholesale/rules";
import { slugify } from "@utils/shared/format";

type Log = (msg: string) => void;

export const BASE_CATEGORIES = [
	{ name: "Solids", description: "Plain-weave jackets in single, quiet colours: the backbone of a wardrobe." },
	{ name: "Checks & Plaids", description: "Windowpanes, glen checks and tartans, from subtle to statement." },
	{ name: "Textured Weaves", description: "Hopsack, herringbone, bouclé and tweed with depth you can feel." },
	{ name: "Evening", description: "Dinner jackets and satin-faced pieces for black tie and after dark." },
	{ name: "Suits", description: "Matched jacket and trousers, cut from one cloth." },
	{ name: "Trousers", description: "Tailored trousers with a clean break and a considered rise." },
	{ name: "Waistcoats", description: "Single- and double-breasted waistcoats to complete a three-piece." },
	{ name: "Shirts", description: "Dress shirts in poplin, twill and oxford with tailored collars." },
	{ name: "Accessories", description: "Ties, pocket squares and braces to finish the look." },
] as const;

export const BASE_SETTINGS: Record<SettingKey, unknown> = {
	free_shipping_threshold: 30000,
	shipping_rates: { standard: 1500, express: 3500 },
	tax_rate_percent: 0,
	announcements: [
		"Wholesale and private-label quotes, by size and quantity",
		"Explore the fabric library: composition, weight and season for every cloth",
		"Independent demonstration prototype: all products and prices are fictional",
	],
	bulk_tiers: DEFAULT_BULK_TIERS,
	mtm_pricing: {
		basePrice: 89500,
		lining: { "half-canvas-bemberg": 0, "full-silk": 12000, "printed-paisley": 8000 },
		monogram: 2500,
		vents: { none: 0, single: 0, double: 0 },
		pockets: { flap: 0, jetted: 0, patch: 4500, ticket: 3500 },
	},
	wholesale_rules: DEFAULT_WHOLESALE_RULES,
	studio_pricing: DEFAULT_STUDIO_PRICING,
};

/** Categories and shop settings every environment needs. Safe to run repeatedly: it only adds what is missing, never overwrites. */
export async function seedBase(log: Log = () => {}): Promise<void> {
	for (const [i, c] of BASE_CATEGORIES.entries()) {
		const slug = slugify(c.name);
		const existing = await CategoryModel.findOne({ where: { slug }, paranoid: false });
		if (!existing) await CategoryModel.create({ name: c.name, slug, description: c.description, image: null, sortOrder: i });
	}
	for (const [key, value] of Object.entries(BASE_SETTINGS) as [SettingKey, unknown][]) {
		const existing = await SettingModel.findByPk(key);
		if (!existing) await SettingModel.create({ key, value });
	}
	log(`base seed: ${BASE_CATEGORIES.length} categories, ${Object.keys(BASE_SETTINGS).length} settings`);
}
