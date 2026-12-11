import { BASE_CATEGORIES } from "../../src/seeders/base.seed";
import { COLLECTIONS, couponDefs, JOURNAL_POSTS, REVIEW_TEXT } from "../../src/seeders/demo-data/content";
import { FABRICS, fabricBySlug } from "../../src/seeders/demo-data/fabrics";
import { PRODUCTS } from "../../src/seeders/demo-data/products";
import { createRng } from "../../src/seeders/demo-data/random";
import { productImageJob, renderJobs, shade, swatchFor } from "../../src/seeders/images";
import { slugify } from "@utils/shared/format";
import { describe, expect, it } from "vitest";

//* The demo catalogue is checked without a database here; test/api/seed.test.ts checks what actually lands in Postgres

describe("demo catalogue definitions", () => {
	it("has at least 48 products with unique slugs", () => {
		expect(PRODUCTS.length).toBeGreaterThanOrEqual(48);
		const slugs = PRODUCTS.map((p) => slugify(p.title));
		expect(new Set(slugs).size).toBe(slugs.length);
	});

	it("puts products in every category, so no filter tab is empty", () => {
		for (const c of BASE_CATEGORIES) {
			expect(PRODUCTS.filter((p) => p.category === c.name).length, c.name).toBeGreaterThan(0);
		}
		const names = BASE_CATEGORIES.map((c) => c.name as string);
		for (const p of PRODUCTS) expect(names, p.title).toContain(p.category);
	});

	it("references only known fabrics, and has 8+ of them", () => {
		expect(FABRICS.length).toBeGreaterThanOrEqual(8);
		for (const p of PRODUCTS) if (p.fabric) expect(() => fabricBySlug(p.fabric!)).not.toThrow();
		for (const j of JOURNAL_POSTS) expect(() => fabricBySlug(j.coverFabric)).not.toThrow();
	});

	it("prices sale items below their compare-at price", () => {
		for (const p of PRODUCTS) if (p.compareAt) expect(p.compareAt, p.title).toBeGreaterThan(p.price);
	});

	it("gives every accessory at least six colour variants", () => {
		for (const p of PRODUCTS.filter((x) => ["tie", "bow-tie", "pocket-square", "braces"].includes(x.kind))) {
			expect(p.colours?.length ?? 0, p.title).toBeGreaterThanOrEqual(6);
		}
	});

	it("fills all four collections and six journal posts", () => {
		expect(COLLECTIONS).toHaveLength(4);
		for (const c of COLLECTIONS) expect(PRODUCTS.filter(c.matches).length, c.name).toBeGreaterThan(0);
		expect(JOURNAL_POSTS).toHaveLength(6);
	});

	it("seeds one valid, one expired and one used-up coupon", () => {
		const now = new Date(Date.UTC(2026, 11, 11));
		const [valid, expired, usedUp] = couponDefs(now);
		expect(valid.endsAt).toBeNull();
		expect(expired.endsAt!.getTime()).toBeLessThan(now.getTime());
		expect(usedUp.usedCount).toBe(usedUp.usageLimit);
	});

	it("has review text for every star rating", () => {
		for (const r of [1, 2, 3, 4, 5] as const) expect(REVIEW_TEXT[r].length).toBeGreaterThan(0);
	});
});

describe("seeded random", () => {
	it("repeats exactly for the same seed", () => {
		const a = createRng(42);
		const b = createRng(42);
		expect(Array.from({ length: 5 }, () => a.int(0, 1000))).toEqual(Array.from({ length: 5 }, () => b.int(0, 1000)));
	});
});

describe("seed images", () => {
	it("darkens and lightens colours", () => {
		expect(shade("#808080", -1)).toBe("#000000");
		expect(shade("#808080", 1)).toBe("#ffffff");
	});

	it("only plans paths when rendering is off", async () => {
		const job = productImageJob("x", 0, "jacket", "front", swatchFor(FABRICS[0]));
		const [img] = await renderJobs([job], false);
		expect(img).toEqual({ url: "uploads/seed/v1/products/x/1-front.webp", width: 1200, height: 1500, blurDataUrl: "" });
	});

	it("renders a real WebP with a blur placeholder", async () => {
		const job = productImageJob("unit-test", 0, "suit", "front", swatchFor(FABRICS[0]));
		const [img] = await renderJobs([job], true, true);
		expect(img.blurDataUrl).toMatch(/^data:image\/webp;base64,/);
	});
});
