import sequelize from "@libs/db/connection";
import { CategoryModel, ProductModel, ReviewModel } from "@models/index";
import { ReviewServ } from "@modules/reviews/services/review.serv";
import { QueryTypes } from "sequelize";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { api } from "./helpers";

const SLUG = "navy-double-breasted-blazer";
const DRAFT = "zz-test-review-draft";
const MARK = "zz-test-review";
let productId: string;

const valid = {
	authorName: "Test Shopper",
	authorEmail: "shopper@example.com",
	rating: 5,
	title: `${MARK} title`,
	body: "Fits well through the shoulders and the cloth is lovely.",
	fitFeedback: "true",
};

beforeAll(async () => {
	productId = (await ProductModel.findOne({ where: { slug: SLUG } }))!.id;
	const solids = await CategoryModel.findOne({ where: { slug: "solids" } });
	await ProductModel.create({
		title: "Zz Test Review Draft",
		slug: DRAFT,
		shortDescription: "Fixture.",
		description: "Fixture.",
		categoryId: solids!.id,
		fabricId: null,
		basePrice: 1000,
		compareAtPrice: null,
		fit: "slim",
		lapelStyle: null,
		closure: null,
		lining: null,
		origin: null,
		seoTitle: null,
		seoDescription: null,
		status: "draft",
	});
});

afterAll(async () => {
	await sequelize.transaction(async (transaction) => {
		await ReviewModel.destroy({ where: { title: `${MARK} title` }, transaction });
		await ReviewServ.recalcRating(productId, transaction);
	});
	await ProductModel.destroy({ where: { slug: DRAFT }, force: true });
	delete process.env.RATE_LIMIT_IN_TESTS;
});

describe("GET /api/products/:slug/reviews", () => {
	it("returns approved reviews only, newest first, without emails", async () => {
		const res = await api().get(`/api/products/${SLUG}/reviews?limit=50`).expect(200);
		const approved = await sequelize.query<{ n: number }>(
			`SELECT count(*)::int AS n FROM reviews WHERE product_id = :productId AND is_approved`,
			{ type: QueryTypes.SELECT, replacements: { productId } },
		);
		expect(res.body.meta.total).toBe(approved[0].n);
		for (const r of res.body.data) expect(r).not.toHaveProperty("authorEmail");
		const dates = res.body.data.map((r: { createdAt: string }) => Date.parse(r.createdAt));
		for (let i = 1; i < dates.length; i++) expect(dates[i - 1]).toBeGreaterThanOrEqual(dates[i]);
	});

	it("filters by rating and sorts by rating", async () => {
		const five = await api().get(`/api/products/${SLUG}/reviews?rating=5`).expect(200);
		for (const r of five.body.data) expect(r.rating).toBe(5);
		const low = await api().get(`/api/products/${SLUG}/reviews?sort=lowest&limit=50`).expect(200);
		const ratings = low.body.data.map((r: { rating: number }) => r.rating);
		expect(ratings).toEqual([...ratings].sort((a, b) => a - b));
	});

	it("rejects a bad rating or sort, and 404s for a hidden product", async () => {
		await api().get(`/api/products/${SLUG}/reviews?rating=6`).expect(422);
		await api().get(`/api/products/${SLUG}/reviews?sort=oldest`).expect(422);
		await api().get(`/api/products/${DRAFT}/reviews`).expect(404);
	});
});

describe("POST /api/products/:slug/reviews", () => {
	it("rejects an empty or invalid review with field errors", async () => {
		const res = await api().post(`/api/products/${SLUG}/reviews`).send({ rating: 9, authorEmail: "nope" }).expect(422);
		expect(Object.keys(res.body.errors).sort()).toEqual(["authorEmail", "authorName", "body", "rating", "title"]);
	});

	it("refuses a review for a product that is not on sale", async () => {
		await api().post(`/api/products/${DRAFT}/reviews`).send(valid).expect(404);
	});

	it("publishes the review and updates the product rating in the same step", async () => {
		const before = await ProductModel.findByPk(productId);
		const res = await api().post(`/api/products/${SLUG}/reviews`).send(valid).expect(201);
		expect(res.body.data).toMatchObject({ authorName: "Test Shopper", rating: 5, fitFeedback: "true", isVerified: false });
		expect(res.body.data).not.toHaveProperty("authorEmail");

		const [stats] = await sequelize.query<{ avg: string; n: number }>(
			`SELECT round(avg(rating)::numeric, 2) AS avg, count(*)::int AS n FROM reviews WHERE product_id = :productId AND is_approved`,
			{ type: QueryTypes.SELECT, replacements: { productId } },
		);
		const after = await ProductModel.findByPk(productId);
		expect(after!.ratingCount).toBe(before!.ratingCount + 1);
		expect(after!.ratingCount).toBe(stats.n);
		expect(Number(after!.ratingAvg)).toBeCloseTo(Number(stats.avg), 2);

		const stored = await ReviewModel.findByPk(res.body.data.id);
		expect(stored!.authorEmail).toBe("shopper@example.com");
		expect(stored!.isApproved).toBe(true);

		const detail = await api().get(`/api/products/${SLUG}`).expect(200);
		expect(detail.body.data.rating.count).toBe(stats.n);
	});

	it("allows 10 posts per 15 minutes, then answers 429", async () => {
		process.env.RATE_LIMIT_IN_TESTS = "true";
		try {
			for (let i = 0; i < 10; i++) await api().post(`/api/products/${SLUG}/reviews`).send({}).expect(422);
			const res = await api().post(`/api/products/${SLUG}/reviews`).send(valid).expect(429);
			expect(res.body).toMatchObject({ success: false });
			expect(res.body.message).toMatch(/wait a few minutes/);
		} finally {
			delete process.env.RATE_LIMIT_IN_TESTS;
		}
	});
});
