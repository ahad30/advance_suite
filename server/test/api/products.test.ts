import sequelize from "@libs/db/connection";
import { CategoryModel, ProductModel } from "@models/index";
import { MAX_LIMIT } from "@utils/db/paginate";
import { QueryTypes } from "sequelize";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { api } from "./helpers";

interface Card {
	id: string;
	slug: string;
	price: number;
	isNew: boolean;
	rating: { avg: number; count: number };
	category: { slug: string } | null;
	images: { url: string }[];
	sizes: { size: string; availability: string }[];
}

const ids = (rows: { id: string }[]) => rows.map((r) => r.id);

async function count(sql: string, replacements: Record<string, unknown> = {}): Promise<number> {
	const [row] = await sequelize.query<{ n: number }>(sql, { type: QueryTypes.SELECT, replacements });
	return row.n;
}

async function orderedIds(orderBy: string): Promise<string[]> {
	const rows = await sequelize.query<{ id: string }>(
		`SELECT id FROM products WHERE status = 'active' AND deleted_at IS NULL ORDER BY ${orderBy} LIMIT 60`,
		{ type: QueryTypes.SELECT },
	);
	return ids(rows);
}

const HIDDEN = ["zz-test-draft-jacket", "zz-test-archived-jacket", "zz-test-deleted-jacket"];

beforeAll(async () => {
	const solids = await CategoryModel.findOne({ where: { slug: "solids" } });
	const base = {
		shortDescription: "Test fixture.",
		description: "A product the storefront must never show.",
		categoryId: solids!.id,
		fabricId: null,
		basePrice: 1000,
		compareAtPrice: null,
		fit: "slim" as const,
		lapelStyle: null,
		closure: null,
		lining: null,
		origin: null,
		seoTitle: null,
		seoDescription: null,
	};
	await ProductModel.create({ ...base, title: "Zz Test Draft Jacket", slug: HIDDEN[0], status: "draft" });
	await ProductModel.create({ ...base, title: "Zz Test Archived Jacket", slug: HIDDEN[1], status: "archived" });
	const deleted = await ProductModel.create({ ...base, title: "Zz Test Deleted Jacket", slug: HIDDEN[2], status: "active" });
	await deleted.destroy();
});

afterAll(async () => {
	await ProductModel.destroy({ where: { slug: HIDDEN }, force: true });
});

describe("GET /api/products", () => {
	it("returns the first page of active products with page meta", async () => {
		const res = await api().get("/api/products").expect(200);
		expect(res.body.success).toBe(true);
		expect(res.body.data).toHaveLength(24);
		expect(res.body.meta).toEqual({ page: 1, limit: 24, total: 48, totalPages: 2 });
	});

	it("never lists draft, archived or deleted products", async () => {
		const res = await api().get("/api/products?limit=60").expect(200);
		const slugs = res.body.data.map((c: Card) => c.slug);
		for (const s of HIDDEN) expect(slugs).not.toContain(s);
		expect(
			await api()
				.get("/api/products?q=zz test")
				.then((r) => r.body.meta.total),
		).toBe(0);
	});

	it("returns cards with absolute image URLs, at most two images and no stock numbers", async () => {
		const res = await api().get("/api/products?limit=60").expect(200);
		for (const card of res.body.data as Card[]) {
			expect(card.images.length).toBeGreaterThan(0);
			expect(card.images.length).toBeLessThanOrEqual(2);
			expect(card.images[0].url).toMatch(/^https?:\/\//);
			expect(JSON.stringify(card)).not.toMatch(/"stock"/);
		}
	});

	it("matches meta.total to the real count for combined filters", async () => {
		const res = await api().get("/api/products?category=solids,evening&size=40R&inStock=1&limit=60").expect(200);
		const expected = await count(
			`SELECT count(*)::int AS n FROM products p JOIN categories c ON c.id = p.category_id
			 WHERE p.status = 'active' AND p.deleted_at IS NULL AND c.slug IN ('solids', 'evening')
			 AND EXISTS (SELECT 1 FROM product_variants v WHERE v.product_id = p.id AND v.size = '40R' AND v.stock > 0)`,
		);
		expect(expected).toBeGreaterThan(0);
		expect(res.body.meta.total).toBe(expected);
		expect(res.body.data).toHaveLength(expected);
		for (const card of res.body.data as Card[]) {
			expect(["solids", "evening"]).toContain(card.category?.slug);
			expect(card.sizes.find((s) => s.size === "40R")?.availability).not.toBe("sold_out");
		}
	});

	it("hides a product whose chosen size is sold out but keeps it without inStock", async () => {
		const [row] = await sequelize.query<{ size: string; slug: string }>(
			`SELECT v.size, p.slug FROM product_variants v JOIN products p ON p.id = v.product_id
			 WHERE v.stock = 0 AND p.status = 'active' AND p.deleted_at IS NULL ORDER BY p.slug, v.size LIMIT 1`,
			{ type: QueryTypes.SELECT },
		);
		const slugsFor = async (qs: string) =>
			(await api().get(`/api/products?size=${row.size}&limit=60${qs}`)).body.data.map((c: Card) => c.slug);
		expect(await slugsFor("")).toContain(row.slug);
		expect(await slugsFor("&inStock=1")).not.toContain(row.slug);
	});

	it("filters by price range, new arrivals, fit, fabric and collection", async () => {
		const priced = await api().get("/api/products?minPrice=30000&maxPrice=50000&limit=60").expect(200);
		for (const c of priced.body.data as Card[]) expect(c.price).toBeGreaterThanOrEqual(30000);
		for (const c of priced.body.data as Card[]) expect(c.price).toBeLessThanOrEqual(50000);
		expect(priced.body.meta.total).toBe(
			await count(
				`SELECT count(*)::int AS n FROM products WHERE status = 'active' AND deleted_at IS NULL AND base_price BETWEEN 30000 AND 50000`,
			),
		);

		const fresh = await api().get("/api/products?isNew=1&limit=60").expect(200);
		expect(fresh.body.meta.total).toBe(
			await count(`SELECT count(*)::int AS n FROM products WHERE status = 'active' AND deleted_at IS NULL AND is_new`),
		);
		for (const c of fresh.body.data as Card[]) expect(c.isNew).toBe(true);

		const slim = await api().get("/api/products?fit=slim&limit=60").expect(200);
		expect(slim.body.meta.total).toBe(
			await count(`SELECT count(*)::int AS n FROM products WHERE status = 'active' AND deleted_at IS NULL AND fit='slim'`),
		);

		const [fabric] = await sequelize.query<{ slug: string; n: number }>(
			`SELECT f.slug, count(p.id)::int AS n FROM fabrics f JOIN products p ON p.fabric_id = f.id
			 GROUP BY f.slug ORDER BY n DESC, f.slug LIMIT 1`,
			{ type: QueryTypes.SELECT },
		);
		expect((await api().get(`/api/products?fabric=${fabric.slug}`)).body.meta.total).toBe(fabric.n);

		const [col] = await sequelize.query<{ slug: string; n: number }>(
			`SELECT c.slug, count(*)::int AS n FROM collections c JOIN product_collections pc ON pc.collection_id = c.id
			 GROUP BY c.slug ORDER BY c.slug LIMIT 1`,
			{ type: QueryTypes.SELECT },
		);
		expect((await api().get(`/api/products?collection=${col.slug}`)).body.meta.total).toBe(col.n);
	});

	it("filters by colour name, ignoring case", async () => {
		const [row] = await sequelize.query<{ color: string; n: number }>(
			`SELECT v.color, count(DISTINCT v.product_id)::int AS n FROM product_variants v
			 GROUP BY v.color ORDER BY n DESC, v.color LIMIT 1`,
			{ type: QueryTypes.SELECT },
		);
		const res = await api()
			.get(`/api/products?color=${encodeURIComponent(row.color.toUpperCase())}`)
			.expect(200);
		expect(res.body.meta.total).toBe(row.n);
	});

	it("searches by word, by prefix and with typos", async () => {
		const flannel = await api().get("/api/products?q=flannel").expect(200);
		expect(flannel.body.meta.total).toBeGreaterThanOrEqual(4);
		expect(flannel.body.meta.total).toBe(
			await count(
				`SELECT count(*)::int AS n FROM products WHERE status = 'active' AND deleted_at IS NULL
				 AND search_vector @@ to_tsquery('english', 'flannel:*')`,
			),
		);
		const prefix = await api().get("/api/products?q=flann").expect(200);
		expect(prefix.body.meta.total).toBe(flannel.body.meta.total);
		const typo = await api().get("/api/products?q=herringbon twed").expect(200);
		expect(typo.body.data.map((c: Card) => c.slug)).toContain("olive-herringbone-tweed-jacket");
	});

	it.each([
		["price_asc", (a: Card, b: Card) => a.price <= b.price],
		["price_desc", (a: Card, b: Card) => a.price >= b.price],
		["rating", (a: Card, b: Card) => a.rating.avg >= b.rating.avg],
	])("sorts by %s", async (sort, inOrder) => {
		const rows: Card[] = (await api().get(`/api/products?sort=${sort}&limit=60`).expect(200)).body.data;
		expect(rows).toHaveLength(48);
		for (let i = 1; i < rows.length; i++) expect(inOrder(rows[i - 1], rows[i]), `${sort} at ${i}`).toBe(true);
	});

	it("sorts by newest and popular in the same order as the database", async () => {
		const newest = await api().get("/api/products?sort=newest&limit=60").expect(200);
		expect(ids(newest.body.data)).toEqual(await orderedIds("created_at DESC, id ASC"));
		const popular = await api().get("/api/products?sort=popular&limit=60").expect(200);
		expect(ids(popular.body.data)).toEqual(await orderedIds("popularity DESC, id ASC"));
	});

	it("pages without repeating or skipping a product", async () => {
		const seen: string[] = [];
		for (let page = 1; page <= 5; page++) {
			const res = await api().get(`/api/products?sort=price_asc&limit=10&page=${page}`).expect(200);
			expect(res.body.meta).toMatchObject({ page, limit: 10, total: 48, totalPages: 5 });
			seen.push(...ids(res.body.data));
		}
		expect(seen).toHaveLength(48);
		expect(new Set(seen).size).toBe(48);
	});

	it("returns an empty page past the end and caps the limit", async () => {
		const past = await api().get("/api/products?page=99").expect(200);
		expect(past.body.data).toEqual([]);
		expect(past.body.meta.total).toBe(48);
		const capped = await api().get("/api/products?limit=1000").expect(200);
		expect(capped.body.meta.limit).toBe(MAX_LIMIT);
	});

	it("rejects bad filter values with a 422 per field", async () => {
		const res = await api().get("/api/products?sort=cheapest&size=99X&minPrice=-1").expect(422);
		expect(res.body.success).toBe(false);
		expect(Object.keys(res.body.errors).sort()).toEqual(["minPrice", "size.0", "sort"]);
	});
});

describe("GET /api/products/facets", () => {
	it("counts each group without its own selection (disjunctive)", async () => {
		const all = (await api().get("/api/products/facets").expect(200)).body.data;
		const solids = (await api().get("/api/products/facets?category=solids").expect(200)).body.data;
		expect(solids.total).toBe(6);
		expect(solids.categories).toEqual(all.categories);

		for (const opt of solids.sizes.slice(0, 4)) {
			const total = (await api().get(`/api/products?category=solids&size=${opt.value}`)).body.meta.total;
			expect(opt.count, opt.value).toBe(total);
		}
	});

	it("keeps a selected size visible with its own count while other sizes still count", async () => {
		const facets = (await api().get("/api/products/facets?category=solids&size=40R").expect(200)).body.data;
		const r38 = facets.sizes.find((s: { value: string }) => s.value === "38R");
		expect(r38.count).toBe((await api().get("/api/products?category=solids&size=38R")).body.meta.total);
		expect(facets.sizes.map((s: { value: string }) => s.value)).toContain("40R");
	});

	it("returns fits, fabrics, colours and a price range with buckets", async () => {
		const f = (await api().get("/api/products/facets").expect(200)).body.data;
		expect(f.total).toBe(48);
		expect(f.fits.map((x: { value: string }) => x.value)).toEqual(["slim", "regular", "classic"]);
		expect(f.fits.reduce((s: number, x: { count: number }) => s + x.count, 0)).toBe(48);
		expect(f.fabrics.length).toBeGreaterThan(0);
		expect(f.colors[0]).toHaveProperty("hex");
		expect(f.price.min).toBe(
			await count(`SELECT min(base_price)::int AS n FROM products WHERE status = 'active' AND deleted_at IS NULL`),
		);
		expect(f.price.max).toBe(
			await count(`SELECT max(base_price)::int AS n FROM products WHERE status = 'active' AND deleted_at IS NULL`),
		);
		expect(f.price.buckets.reduce((s: number, b: { count: number }) => s + b.count, 0)).toBe(48);
	});

	it("validates the same way as the list", async () => {
		await api().get("/api/products/facets?sort=nope").expect(422);
	});
});

describe("GET /api/products/:slug", () => {
	it("returns the full product with variants, images and rating breakdown", async () => {
		const [p] = await sequelize.query<{ slug: string; id: string; rating_count: number }>(
			`SELECT slug, id, rating_count FROM products WHERE status = 'active' AND deleted_at IS NULL AND rating_count > 3 ORDER BY slug LIMIT 1`,
			{ type: QueryTypes.SELECT },
		);
		const res = await api().get(`/api/products/${p.slug}`).expect(200);
		const d = res.body.data;
		expect(d.slug).toBe(p.slug);
		expect(d.images.length).toBe(
			await count(`SELECT count(*)::int AS n FROM product_images WHERE product_id = :id`, { id: p.id }),
		);
		expect(d.variants.length).toBeGreaterThan(0);
		for (const v of d.variants) {
			expect(v).not.toHaveProperty("stock");
			expect(["in_stock", "low_stock", "sold_out"]).toContain(v.availability);
			if (v.availability !== "low_stock") expect(v.stockLeft).toBeNull();
		}
		const histogramTotal = Object.values(d.rating.histogram as Record<string, number>).reduce((s, n) => s + n, 0);
		expect(histogramTotal).toBe(
			await count(`SELECT count(*)::int AS n FROM reviews WHERE product_id = :id AND is_approved`, { id: p.id }),
		);
		expect(d.rating.count).toBe(p.rating_count);
		expect(Object.keys(d.rating.fit).sort()).toEqual(["large", "small", "true"]);
		expect(d.fabric === null || typeof d.fabric.swatchImage === "string").toBe(true);
	});

	it("charges the long sizes their override price", async () => {
		const res = await api().get("/api/products?category=solids&size=48L&limit=1").expect(200);
		if (res.body.data.length === 0) return;
		const d = (await api().get(`/api/products/${res.body.data[0].slug}`)).body.data;
		const long = d.variants.find((v: { size: string }) => v.size === "48L");
		expect(long.price).toBe(d.price + 2000);
	});

	it.each(HIDDEN.concat("no-such-product"))("returns 404 for %s", async (slug) => {
		const res = await api().get(`/api/products/${slug}`).expect(404);
		expect(res.body.success).toBe(false);
	});
});

describe("GET /api/products/:slug/related", () => {
	it("returns other products, same category first, up to the limit", async () => {
		const slug = "navy-double-breasted-blazer";
		const self = (await api().get(`/api/products/${slug}`)).body.data;
		const res = await api().get(`/api/products/${slug}/related`).expect(200);
		expect(res.body.data).toHaveLength(8);
		expect(res.body.data.map((c: Card) => c.slug)).not.toContain(slug);
		expect(res.body.data[0].category.slug).toBe(self.category.slug);
		expect((await api().get(`/api/products/${slug}/related?limit=3`)).body.data).toHaveLength(3);
	});

	it("returns 404 for a hidden product", async () => {
		await api().get(`/api/products/${HIDDEN[0]}/related`).expect(404);
	});
});

describe("GET /api/products/:slug/complete-the-look", () => {
	it("suggests one piece from each other category in the look", async () => {
		const res = await api().get("/api/products/navy-double-breasted-blazer/complete-the-look").expect(200);
		const cats = res.body.data.map((c: Card) => c.category?.slug);
		expect(cats.length).toBeGreaterThan(0);
		expect(new Set(cats).size).toBe(cats.length);
		for (const c of cats) expect(["trousers", "waistcoats", "shirts", "accessories"]).toContain(c);
	});

	it("skips the product's own category", async () => {
		const res = await api().get("/api/products/charcoal-flannel-trousers/complete-the-look").expect(200);
		expect(res.body.data.map((c: Card) => c.category?.slug)).not.toContain("trousers");
	});
});

describe("GET /api/search/suggest", () => {
	it("finds Charcoal from a typo", async () => {
		const res = await api().get("/api/search/suggest?q=chacol").expect(200);
		expect(res.body.data.products.some((p: { title: string }) => /charcoal/i.test(p.title))).toBe(true);
	});

	it("returns at most 6 products, 3 categories and 3 fabrics", async () => {
		const res = await api().get("/api/search/suggest?q=wool").expect(200);
		expect(res.body.data.products.length).toBeLessThanOrEqual(6);
		expect(res.body.data.categories.length).toBeLessThanOrEqual(3);
		expect(res.body.data.fabrics.length).toBeLessThanOrEqual(3);
	});

	it("matches categories and fabrics by name", async () => {
		const res = await api().get("/api/search/suggest?q=flanel").expect(200);
		expect(res.body.data.fabrics.some((f: { name: string }) => /flannel/i.test(f.name))).toBe(true);
		const cat = await api().get("/api/search/suggest?q=waist").expect(200);
		expect(cat.body.data.categories.map((c: { slug: string }) => c.slug)).toContain("waistcoats");
	});

	it("needs at least 2 characters", async () => {
		await api().get("/api/search/suggest?q=a").expect(422);
		await api().get("/api/search/suggest").expect(422);
	});

	it("treats SQL and LIKE characters as plain text", async () => {
		const res = await api()
			.get(`/api/search/suggest?q=${encodeURIComponent("%_' OR 1=1 --")}`)
			.expect(200);
		expect(res.body.data.categories).toEqual([]);
	});
});
