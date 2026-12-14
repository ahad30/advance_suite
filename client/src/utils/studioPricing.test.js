import { describe, expect, it } from "vitest";
import { DEFAULT_CONFIG } from "./studioConfig";
import { unitPrice, volumePrice, weaveKey } from "./studioPricing";

const PRICING = {
	base: 89500,
	fabricByWeave: { twill: 0, boucle: 9000, linen: 4000, "glen check": 6000 },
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

describe("studioPricing", () => {
	it("matches library weave names to price keys", () => {
		expect(weaveKey("Bouclé")).toBe("boucle");
		expect(weaveKey("Plain linen")).toBe("linen");
		expect(weaveKey("Glen check")).toBe("glen check");
		expect(weaveKey("Grenadine (garza grossa)")).toBe("grenadine");
	});

	it("prices the house default at the base price", () => {
		expect(unitPrice(DEFAULT_CONFIG, { weave: "Twill" }, PRICING).unit).toBe(89500);
	});

	it("adds every chosen option and the private label", () => {
		const config = {
			...DEFAULT_CONFIG,
			lapel: "peak",
			breasted: "double",
			buttons: 6,
			material: "brass",
			lining: "paisley-burgundy",
			monogram: "AB",
		};
		const label = { enabled: true, brand: "X", labelStyle: "woven-navy", placement: "neck", packaging: "gift-box" };
		const { unit, items } = unitPrice(config, { weave: "Bouclé" }, PRICING, label);
		expect(unit).toBe(89500 + 9000 + 4500 + 8000 + 3500 + 8000 + 2500 + 450 + 2800);
		expect(items.map((i) => i.label)).toContain("Monogram");
	});

	it("leaves the private label out when it is off", () => {
		const off = { enabled: false, brand: "", labelStyle: "woven-navy", placement: "neck", packaging: "gift-box" };
		expect(unitPrice(DEFAULT_CONFIG, { weave: "Twill" }, PRICING, off).unit).toBe(89500);
	});

	it("applies the volume tier", () => {
		const tiers = [
			{ minQty: 10, discountPct: 10 },
			{ minQty: 100, discountPct: 25 },
		];
		expect(volumePrice(89500, 100, tiers)).toEqual({ perPiece: 67125, total: 6712500, discountPct: 25 });
		expect(volumePrice(89500, 5, tiers)).toEqual({ perPiece: 89500, total: 447500, discountPct: 0 });
	});
});
