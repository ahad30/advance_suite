import sequelize from "@libs/db/connection";
import { CategoryModel, CouponModel, ProductModel, ProductVariantModel } from "@models/index";
import { QueryTypes } from "sequelize";
import { describe, expect, it } from "vitest";

//* What the migration and demo seed actually put in Postgres (the definitions are checked in test/unit/seed-data.test.ts)

async function one<T extends object>(sql: string, replacements?: Record<string, unknown>): Promise<T> {
	const [row] = await sequelize.query<T>(sql, { type: QueryTypes.SELECT, replacements });
	if (!row) throw new Error(`no row returned by: ${sql}`);
	return row;
}

describe("demo seed", () => {
	it("creates 48 active products", async () => {
		expect(await ProductModel.count({ where: { status: "active" } })).toBe(48);
	});

	it("leaves no category empty", async () => {
		const rows = await sequelize.query<{ name: string; n: number }>(
			`SELECT c.name, count(p.id)::int AS n FROM categories c LEFT JOIN products p ON p.category_id = c.id GROUP BY c.name`,
			{ type: QueryTypes.SELECT },
		);
		expect(rows).toHaveLength(9);
		for (const r of rows) expect(r.n, r.name).toBeGreaterThan(0);
	});

	it("gives every product 3-5 images and 6-10 variants", async () => {
		const rows = await sequelize.query<{ title: string; images: number; variants: number }>(
			`SELECT p.title,
				(SELECT count(*)::int FROM product_images i WHERE i.product_id = p.id) AS images,
				(SELECT count(*)::int FROM product_variants v WHERE v.product_id = p.id) AS variants
			 FROM products p`,
			{ type: QueryTypes.SELECT },
		);
		for (const r of rows) {
			expect(r.images, r.title).toBeGreaterThanOrEqual(3);
			expect(r.images, r.title).toBeLessThanOrEqual(5);
			expect(r.variants, r.title).toBeGreaterThanOrEqual(6);
			expect(r.variants, r.title).toBeLessThanOrEqual(10);
		}
	});

	it("has sold-out and low-stock variants, and one fully sold-out product", async () => {
		expect(await ProductVariantModel.count({ where: { stock: 0 } })).toBeGreaterThan(0);
		const low = await one<{ n: number }>("SELECT count(*)::int AS n FROM product_variants WHERE stock BETWEEN 1 AND 3");
		expect(low.n).toBeGreaterThan(0);
		const soldOut = await one<{ n: number }>(
			"SELECT count(*)::int AS n FROM products p WHERE NOT EXISTS (SELECT 1 FROM product_variants v WHERE v.product_id = p.id AND v.stock > 0)",
		);
		expect(soldOut.n).toBeGreaterThanOrEqual(1);
	});

	it("keeps rating_avg and rating_count in step with approved reviews", async () => {
		const mismatches = await one<{ n: number }>(
			`SELECT count(*)::int AS n FROM products p
			 WHERE p.rating_count <> (SELECT count(*) FROM reviews r WHERE r.product_id = p.id AND r.is_approved)
			    OR p.rating_avg <> coalesce((SELECT round(avg(r.rating), 2) FROM reviews r WHERE r.product_id = p.id AND r.is_approved), 0)`,
		);
		expect(mismatches.n).toBe(0);
	});

	it("gives every category an image and seeds three coupons", async () => {
		expect(await CategoryModel.count({ where: { image: null } })).toBe(0);
		expect(await CouponModel.count()).toBe(3);
	});
});

describe("schema", () => {
	it("fills the search vector through the trigger", async () => {
		const hit = await one<{ title: string }>(
			"SELECT title FROM products WHERE search_vector @@ plainto_tsquery('english', 'flannel') ORDER BY title LIMIT 1",
		);
		expect(hit?.title).toMatch(/Flannel/);
	});

	it("finds misspellings through pg_trgm", async () => {
		const hit = await one<{ title: string }>(
			"SELECT title FROM products WHERE similarity(title, :q) > 0.2 ORDER BY similarity(title, :q) DESC LIMIT 1",
			{ q: "herringbon twed" },
		);
		expect(hit?.title).toMatch(/Herringbone/);
	});

	it("re-indexes products when their fabric is renamed", async () => {
		await sequelize
			.transaction(async (transaction) => {
				await sequelize.query("UPDATE fabrics SET name = 'Zebrawood Flannel' WHERE slug = 'charcoal-flannel'", {
					transaction,
				});
				const [row] = await sequelize.query<{ n: number }>(
					"SELECT count(*)::int AS n FROM products WHERE search_vector @@ plainto_tsquery('english', 'zebrawood')",
					{ type: QueryTypes.SELECT, transaction },
				);
				expect(row.n).toBeGreaterThan(0);
				throw new Error("rollback");
			})
			.catch((err: Error) => {
				if (err.message !== "rollback") throw err;
			});
	});

	it("issues order numbers from a sequence", async () => {
		const a = await one<{ n: number }>("SELECT nextval('order_number_seq')::int AS n");
		const b = await one<{ n: number }>("SELECT nextval('order_number_seq')::int AS n");
		expect(b.n).toBe(a.n + 1);
	});

	it.each([
		["an unknown size", "UPDATE product_variants SET size = '99X' WHERE id = (SELECT id FROM product_variants LIMIT 1)"],
		["negative stock", "UPDATE product_variants SET stock = -1 WHERE id = (SELECT id FROM product_variants LIMIT 1)"],
		[
			"a compare-at price below the price",
			"UPDATE products SET compare_at_price = 1 WHERE id = (SELECT id FROM products LIMIT 1)",
		],
		["a lowercase coupon code", "UPDATE coupons SET code = 'welcome10' WHERE code = 'WELCOME10'"],
		["more coupon uses than allowed", "UPDATE coupons SET used_count = 51 WHERE code = 'FIRSTFIT'"],
	])("rejects %s with a CHECK constraint", async (_label, sql) => {
		await expect(sequelize.query(sql)).rejects.toThrow(/check constraint/);
	});
});
