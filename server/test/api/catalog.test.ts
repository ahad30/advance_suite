import sequelize from "@libs/db/connection";
import { STATIC_PATHS } from "@modules/content/services/sitemap.serv";
import { QueryTypes } from "sequelize";
import { describe, expect, it } from "vitest";
import { api } from "./helpers";

const n = async (sql: string) => (await sequelize.query<{ n: number }>(sql, { type: QueryTypes.SELECT }))[0].n;

describe("GET /api/categories", () => {
	it("lists active categories in menu order with live product counts", async () => {
		const res = await api().get("/api/categories").expect(200);
		expect(res.body.data).toHaveLength(9);
		expect(res.body.data[0]).toMatchObject({ slug: "solids", name: "Solids" });
		const counts = res.body.data.map((c: { productCount: number }) => c.productCount);
		expect(counts.reduce((s: number, x: number) => s + x, 0)).toBe(48);
	});
});

describe("GET /api/collections", () => {
	it("lists collections, featured first, with product counts", async () => {
		const res = await api().get("/api/collections").expect(200);
		expect(res.body.data).toHaveLength(4);
		const featured = res.body.data.map((c: { isFeatured: boolean }) => c.isFeatured);
		expect(featured).toEqual([...featured].sort((a, b) => Number(b) - Number(a)));
		for (const c of res.body.data) {
			expect(c.productCount).toBeGreaterThan(0);
			expect(c.heroImage === null || /^https?:\/\//.test(c.heroImage)).toBe(true);
		}
	});

	it("returns one collection by slug, or 404", async () => {
		const first = (await api().get("/api/collections")).body.data[0];
		const res = await api().get(`/api/collections/${first.slug}`).expect(200);
		expect(res.body.data).toEqual(first);
		await api().get("/api/collections/no-such-collection").expect(404);
	});
});

describe("GET /api/fabrics", () => {
	it("pages the fabric library and lists the filter options", async () => {
		const res = await api().get("/api/fabrics?limit=5").expect(200);
		expect(res.body.data).toHaveLength(5);
		expect(res.body.meta).toMatchObject({ page: 1, limit: 5, total: 18, totalPages: 4 });
		expect(res.body.meta.options.weaves.length).toBeGreaterThan(3);
		expect(res.body.meta.options.seasons.length).toBeGreaterThan(1);
		expect(res.body.data[0].swatchImage).toMatch(/^https?:\/\//);
	});

	it("filters by weave, season, composition and weight", async () => {
		const flannel = await api().get("/api/fabrics?weave=FLANNEL").expect(200);
		expect(flannel.body.meta.total).toBe(await n(`SELECT count(*)::int AS n FROM fabrics WHERE lower(weave) = 'flannel'`));
		for (const f of flannel.body.data) expect(f.weave.toLowerCase()).toBe("flannel");

		const linen = await api().get("/api/fabrics?composition=linen").expect(200);
		expect(linen.body.meta.total).toBe(await n(`SELECT count(*)::int AS n FROM fabrics WHERE composition ILIKE '%linen%'`));

		const season = (await api().get("/api/fabrics")).body.meta.options.seasons[0];
		const bySeason = await api()
			.get(`/api/fabrics?season=${encodeURIComponent(season)}`)
			.expect(200);
		for (const f of bySeason.body.data) expect(f.season).toBe(season);

		const light = await api().get("/api/fabrics?maxWeight=260").expect(200);
		for (const f of light.body.data) expect(f.weightGsm).toBeLessThanOrEqual(260);
	});

	it("rejects an impossible weight range", async () => {
		const res = await api().get("/api/fabrics?minWeight=400&maxWeight=200").expect(422);
		expect(res.body.errors).toHaveProperty("maxWeight");
	});

	it("returns one fabric with its product count, or 404", async () => {
		const first = (await api().get("/api/fabrics?limit=1")).body.data[0];
		const res = await api().get(`/api/fabrics/${first.slug}`).expect(200);
		expect(res.body.data).toEqual(first);
		await api().get("/api/fabrics/no-such-fabric").expect(404);
	});
});

describe("GET /api/settings/public", () => {
	it("returns only the storefront settings", async () => {
		const res = await api().get("/api/settings/public").expect(200);
		expect(Object.keys(res.body.data).sort()).toEqual([
			"announcements",
			"currency",
			"freeShippingThreshold",
			"shippingRates",
		]);
		expect(res.body.data).toMatchObject({
			currency: "USD",
			freeShippingThreshold: 30000,
			shippingRates: { standard: 1500, express: 3500 },
		});
	});
});

describe("GET /api/sitemap.xml", () => {
	it("serves XML with every public page and nothing hidden", async () => {
		const res = await api().get("/api/sitemap.xml").expect(200);
		expect(res.headers["content-type"]).toMatch(/application\/xml/);
		expect(res.headers["cache-control"]).toBe("public, max-age=3600");
		const locs = [...res.text.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);

		const expected =
			STATIC_PATHS.length +
			(await n(`SELECT count(*)::int AS n FROM products WHERE status = 'active' AND deleted_at IS NULL`)) +
			(await n(`SELECT count(*)::int AS n FROM categories WHERE is_active AND deleted_at IS NULL`)) +
			(await n(`SELECT count(*)::int AS n FROM collections WHERE deleted_at IS NULL`)) +
			(await n(`SELECT count(*)::int AS n FROM fabrics WHERE deleted_at IS NULL`)) +
			(await n(`SELECT count(*)::int AS n FROM journal_posts WHERE published_at <= now() AND deleted_at IS NULL`));
		expect(locs).toHaveLength(expected);
		expect(new Set(locs).size).toBe(locs.length);
		expect(locs).toContain("http://localhost:5173/products/navy-double-breasted-blazer");
		expect(locs).toContain("http://localhost:5173/category/solids");
		for (const loc of locs) expect(loc.startsWith("http://localhost:5173/")).toBe(true);
	});
});
