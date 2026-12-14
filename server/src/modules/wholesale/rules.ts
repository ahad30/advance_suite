import { SettingModel } from "@models/index";

//* Demonstration values, not confirmed business policy: the owner edits them in `settings` and both client and server read them from there

export interface WholesaleRules {
	minPiecesPerLine: number;
	minPiecesPerSize: number;
	maxLines: number;
	maxSampleFabrics: number;
	draftDays: number;
	currencies: string[];
	attachments: { maxFiles: number; maxFileBytes: number; maxTotalBytes: number };
}

export interface StudioPricing {
	base: number;
	fabricByWeave: Record<string, number>;
	lapel: Record<string, number>;
	breasted: Record<string, number>;
	buttonMaterial: Record<string, number>;
	lining: Record<string, number>;
	monogram: number;
	privateLabel: { wovenLabel: number; printedLabel: number; packaging: Record<string, number> };
}

export interface BulkTier {
	minQty: number;
	discountPct: number;
}

export const DEFAULT_WHOLESALE_RULES: WholesaleRules = {
	minPiecesPerLine: 20,
	minPiecesPerSize: 2,
	maxLines: 10,
	maxSampleFabrics: 6,
	draftDays: 30,
	currencies: ["USD", "EUR", "GBP"],
	attachments: { maxFiles: 5, maxFileBytes: 10 * 1024 * 1024, maxTotalBytes: 25 * 1024 * 1024 },
};

export const DEFAULT_STUDIO_PRICING: StudioPricing = {
	base: 89500,
	fabricByWeave: {
		twill: 0,
		sharkskin: 2000,
		hopsack: 2000,
		linen: 0,
		flannel: 3000,
		herringbone: 3000,
		"glen check": 4000,
		windowpane: 4000,
		tartan: 4000,
		boucle: 7000,
		barathea: 6000,
		velvet: 9000,
	},
	lapel: { notch: 0, peak: 4500, shawl: 6000 },
	breasted: { single: 0, double: 8000 },
	buttonMaterial: { horn: 0, corozo: 1500, brass: 3500, "mother-of-pearl": 6000 },
	lining: { solid: 0, contrast: 3500, paisley: 8000 },
	monogram: 2500,
	privateLabel: {
		wovenLabel: 450,
		printedLabel: 250,
		packaging: { "garment-bag": 1200, "gift-box": 2800, "tissue-wrap": 300 },
	},
};

export const DEFAULT_BULK_TIERS: BulkTier[] = [
	{ minQty: 10, discountPct: 10 },
	{ minQty: 25, discountPct: 15 },
	{ minQty: 50, discountPct: 20 },
	{ minQty: 100, discountPct: 25 },
];

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/** Every rule the quote builder and studio use, read fresh from `settings`; a missing or malformed row falls back to the default. */
export async function loadWholesaleRules(): Promise<{ rules: WholesaleRules; pricing: StudioPricing; bulkTiers: BulkTier[] }> {
	const rows = await SettingModel.findAll({ where: { key: ["wholesale_rules", "studio_pricing", "bulk_tiers"] } });
	const value = new Map(rows.map((r) => [r.key, r.value]));
	const rules = value.get("wholesale_rules");
	const pricing = value.get("studio_pricing");
	const tiers = value.get("bulk_tiers");
	return {
		rules: isObject(rules)
			? {
					...DEFAULT_WHOLESALE_RULES,
					...rules,
					attachments: {
						...DEFAULT_WHOLESALE_RULES.attachments,
						...(isObject(rules.attachments) ? rules.attachments : {}),
					},
				}
			: DEFAULT_WHOLESALE_RULES,
		pricing: isObject(pricing) ? { ...DEFAULT_STUDIO_PRICING, ...pricing } : DEFAULT_STUDIO_PRICING,
		bulkTiers: Array.isArray(tiers) ? (tiers as BulkTier[]) : DEFAULT_BULK_TIERS,
	};
}
