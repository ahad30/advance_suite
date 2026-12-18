import { NEWSLETTER_LIMIT } from "@middlewares/rate-limit.middleware";
import { JournalPostModel, NewsletterSubscriberModel } from "@models/index";
import { Op } from "sequelize";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { api } from "./helpers";

const DRAFT = "zz-test-journal-draft";
const SCHEDULED = "zz-test-journal-scheduled";
const MAIL = "zz-test-newsletter";

const fixture = (slug: string, publishedAt: Date | null) => ({
	title: slug,
	slug,
	excerpt: "Fixture.",
	coverImage: null,
	body: "Fixture.",
	tags: [],
	author: "Test",
	readingMinutes: 1,
	publishedAt,
});

beforeAll(async () => {
	await JournalPostModel.bulkCreate([fixture(DRAFT, null), fixture(SCHEDULED, new Date(Date.now() + 86_400_000))]);
});

afterAll(async () => {
	await JournalPostModel.destroy({ where: { slug: [DRAFT, SCHEDULED] }, force: true });
	await NewsletterSubscriberModel.destroy({ where: { email: { [Op.like]: `${MAIL}%` } } });
	delete process.env.RATE_LIMIT_IN_TESTS;
});

describe("GET /api/journal", () => {
	it("lists published posts only, newest first, without bodies", async () => {
		const res = await api().get("/api/journal?limit=24").expect(200);
		const live = await JournalPostModel.count({ where: { publishedAt: { [Op.ne]: null, [Op.lte]: new Date() } } });
		expect(res.body.meta.total).toBe(live);
		expect(live).toBeGreaterThan(0);
		const slugs = res.body.data.map((p: { slug: string }) => p.slug);
		expect(slugs).not.toContain(DRAFT);
		expect(slugs).not.toContain(SCHEDULED);
		for (const p of res.body.data) {
			expect(p).not.toHaveProperty("body");
			expect(p).not.toHaveProperty("id");
		}
		const dates = res.body.data.map((p: { publishedAt: string }) => Date.parse(p.publishedAt));
		for (let i = 1; i < dates.length; i++) expect(dates[i - 1]).toBeGreaterThanOrEqual(dates[i]);
	});

	it("pages with limit", async () => {
		const res = await api().get("/api/journal?limit=2").expect(200);
		expect(res.body.data).toHaveLength(2);
		expect(res.body.meta).toMatchObject({ page: 1, limit: 2 });
	});
});

describe("GET /api/journal/:slug", () => {
	it("returns one published post with its body and a full cover URL", async () => {
		const list = await api().get("/api/journal?limit=1").expect(200);
		const slug = list.body.data[0].slug;
		const res = await api().get(`/api/journal/${slug}`).expect(200);
		expect(res.body.data.slug).toBe(slug);
		expect(res.body.data.body.length).toBeGreaterThan(50);
		if (res.body.data.coverImage) expect(res.body.data.coverImage).toMatch(/^https?:\/\//);
	});

	it("404s for an unknown, draft or scheduled post", async () => {
		await api().get("/api/journal/no-such-post").expect(404);
		await api().get(`/api/journal/${DRAFT}`).expect(404);
		await api().get(`/api/journal/${SCHEDULED}`).expect(404);
	});
});

describe("POST /api/newsletter", () => {
	it("rejects a missing or malformed address with field errors", async () => {
		const res = await api().post("/api/newsletter").send({ email: "not-an-email" }).expect(422);
		expect(res.body.errors).toHaveProperty("email");
		await api().post("/api/newsletter").send({}).expect(422);
		await api()
			.post("/api/newsletter")
			.send({ email: `${MAIL}-src@example.com`, source: "elsewhere" })
			.expect(422);
	});

	it("stores one lower-case row however often and however cased the address is sent", async () => {
		const first = await api()
			.post("/api/newsletter")
			.send({ email: ` ${MAIL}-a@Example.COM `, source: "home" })
			.expect(200);
		const again = await api()
			.post("/api/newsletter")
			.send({ email: `${MAIL.toUpperCase()}-A@example.com` })
			.expect(200);
		expect(again.body).toEqual(first.body);
		const rows = await NewsletterSubscriberModel.findAll({ where: { email: { [Op.like]: `${MAIL}-a%` } } });
		expect(rows.map((r) => r.email)).toEqual([`${MAIL}-a@example.com`]);
		expect(rows[0].source).toBe("home");
	});

	it("turns a lapsed address back on", async () => {
		const email = `${MAIL}-b@example.com`;
		await NewsletterSubscriberModel.create({ email, source: null, confirmedAt: null, unsubscribedAt: new Date() });
		await api().post("/api/newsletter").send({ email }).expect(200);
		const row = await NewsletterSubscriberModel.findOne({ where: { email } });
		expect(row!.unsubscribedAt).toBeNull();
	});

	it("allows NEWSLETTER_LIMIT posts per 15 minutes, then answers 429", async () => {
		process.env.RATE_LIMIT_IN_TESTS = "true";
		try {
			for (let i = 0; i < NEWSLETTER_LIMIT; i++) await api().post("/api/newsletter").send({}).expect(422);
			const res = await api()
				.post("/api/newsletter")
				.send({ email: `${MAIL}-c@example.com` })
				.expect(429);
			expect(res.body.message).toMatch(/wait a few minutes/);
		} finally {
			delete process.env.RATE_LIMIT_IN_TESTS;
		}
	});
});
