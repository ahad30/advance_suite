import { buildSitemapXml, escapeXml } from "@modules/content/sitemap-xml";
import { buildPriceBuckets, withSelected } from "@modules/products/facet-builder";
import { availabilityOf, toProductCard, type CardSource } from "@modules/products/product-card";
import { colorDistance, hexToRgb } from "@modules/shared/color";
import { LOW_STOCK_THRESHOLD } from "@utils/shared/constants";
import { describe, expect, it } from "vitest";

describe("buildPriceBuckets", () => {
	it("returns nothing for no prices", () => {
		expect(buildPriceBuckets([])).toEqual([]);
	});

	it("rounds edges to $50 and puts every price in exactly one bucket", () => {
		const prices = [19500, 21337, 38500, 52500, 64900, 89500];
		const buckets = buildPriceBuckets(prices);
		expect(buckets.length).toBeLessThanOrEqual(5);
		for (const b of buckets) {
			expect(b.min % 5000).toBe(0);
			expect(b.max % 5000).toBe(0);
		}
		expect(buckets[0].min).toBeLessThanOrEqual(19500);
		expect(buckets.at(-1)!.max).toBeGreaterThanOrEqual(89500);
		expect(buckets.reduce((s, b) => s + b.count, 0)).toBe(prices.length);
		for (let i = 1; i < buckets.length; i++) expect(buckets[i].min).toBe(buckets[i - 1].max);
	});

	it("puts a price on the top edge in the last bucket", () => {
		const buckets = buildPriceBuckets([10000, 20000]);
		expect(buckets.at(-1)!.max).toBe(20000);
		expect(buckets.reduce((s, b) => s + b.count, 0)).toBe(2);
	});

	it("handles a single price", () => {
		expect(buildPriceBuckets([42500])).toEqual([{ min: 40000, max: 45000, count: 1 }]);
	});
});

describe("withSelected", () => {
	it("keeps a ticked option that no longer has matches, with a zero count", () => {
		const out = withSelected([{ value: "40R", label: "40R", count: 3 }], ["40R", "48L"]);
		expect(out).toEqual([
			{ value: "40R", label: "40R", count: 3 },
			{ value: "48L", label: "48L", count: 0 },
		]);
	});
});

describe("colorDistance", () => {
	it("is zero for the same colour and ignores case and the hash", () => {
		expect(colorDistance("#1F2A44", "1f2a44")).toBe(0);
	});

	it("ranks navy closer to charcoal than to sand", () => {
		const navy = "#1F2A44";
		expect(colorDistance(navy, "#3A3D42")).toBeLessThan(colorDistance(navy, "#C9B48A"));
	});

	it("returns infinity for a malformed colour so it sorts last", () => {
		expect(hexToRgb("#12")).toBeNull();
		expect(colorDistance("#000000", "navy")).toBe(Number.POSITIVE_INFINITY);
	});
});

describe("sitemap XML", () => {
	it("escapes the five XML characters", () => {
		expect(escapeXml(`a&b<c>"d'`)).toBe("a&amp;b&lt;c&gt;&quot;d&apos;");
	});

	it("builds absolute, escaped URLs with date-only lastmod", () => {
		const xml = buildSitemapXml("https://shop.example/", [
			{ path: "/" },
			{ path: "/products/a&b", lastModified: new Date("2026-11-30T22:15:00Z") },
		]);
		expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
		expect(xml).toContain("<url><loc>https://shop.example/</loc></url>");
		expect(xml).toContain("<loc>https://shop.example/products/a&amp;b</loc><lastmod>2026-11-30</lastmod>");
	});
});

describe("product card", () => {
	const base: CardSource = {
		id: "p1",
		slug: "navy-blazer",
		title: "Navy Blazer",
		fit: "slim",
		basePrice: 50000,
		compareAtPrice: null,
		currency: "USD",
		isNew: false,
		ratingAvg: 4.5,
		ratingCount: 2,
		category: { slug: "solids", name: "Solids" },
		images: [
			{ url: "uploads/b.webp", alt: "back", type: "back", position: 1, width: 800, height: 1000, blurDataUrl: null },
			{ url: "uploads/d.webp", alt: "detail", type: "detail", position: 2, width: 800, height: 1000, blurDataUrl: null },
			{ url: "uploads/a.webp", alt: "front", type: "front", position: 0, width: 800, height: 1000, blurDataUrl: "data:x" },
		],
		variants: [
			{ size: "42R", color: "Navy", colorHex: "#1F2A44", stock: 5 },
			{ size: "40R", color: "Navy", colorHex: "#1F2A44", stock: 0 },
			{ size: "38R", color: "Navy", colorHex: "#1F2A44", stock: 2 },
		],
	};

	it("publishes a status, and a count only when stock is low", () => {
		expect(availabilityOf(0)).toEqual({ availability: "sold_out", stockLeft: null });
		expect(availabilityOf(LOW_STOCK_THRESHOLD)).toEqual({ availability: "low_stock", stockLeft: LOW_STOCK_THRESHOLD });
		expect(availabilityOf(LOW_STOCK_THRESHOLD + 1)).toEqual({ availability: "in_stock", stockLeft: null });
	});

	it("takes the first two images in position order with absolute URLs", () => {
		const card = toProductCard(base);
		expect(card.images.map((i) => i.type)).toEqual(["front", "back"]);
		expect(card.images[0].url).toMatch(/^https?:\/\/.+\/uploads\/a\.webp$/);
	});

	it("lists sizes in size order with their availability and one swatch per colour", () => {
		const card = toProductCard(base);
		expect(card.sizes).toEqual([
			{ size: "38R", availability: "low_stock" },
			{ size: "40R", availability: "sold_out" },
			{ size: "42R", availability: "in_stock" },
		]);
		expect(card.swatches).toEqual([{ name: "Navy", hex: "#1F2A44" }]);
		expect(card).not.toHaveProperty("stock");
	});

	it("sets badges for new, sale and sold out", () => {
		expect(toProductCard(base).badges).toEqual([]);
		const sale = toProductCard({ ...base, isNew: true, compareAtPrice: 60000 });
		expect(sale.isOnSale).toBe(true);
		expect(sale.badges).toEqual(["new", "sale"]);
		const soldOut = toProductCard({ ...base, variants: base.variants!.map((v) => ({ ...v, stock: 0 })) });
		expect(soldOut.availability).toBe("sold_out");
		expect(soldOut.badges).toEqual(["sold_out"]);
	});

	it("does not call a compare-at price at or below the price a sale", () => {
		expect(toProductCard({ ...base, compareAtPrice: 50000 }).isOnSale).toBe(false);
	});

	it("marks low stock when the whole product is nearly gone", () => {
		const low = toProductCard({ ...base, variants: [{ size: "40R", color: "Navy", colorHex: "#1F2A44", stock: 1 }] });
		expect(low.availability).toBe("low_stock");
		expect(low.badges).toContain("low_stock");
	});
});
