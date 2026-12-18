import configs from "@configs/config";
import { InquiryEventModel, QuotationModel } from "@models/index";
import { randomUUID } from "node:crypto";
import request from "supertest";
import { afterEach, describe, expect, it } from "vitest";
import { app } from "./helpers";

const agent = () => request.agent(app);

const asOwner = async () => {
	const owner = agent();
	const res = await owner.put("/api/demo/role").send({ role: "owner" });
	expect(res.status).toBe(200);
	return owner;
};

const submitInquiry = async (company = `Zz Owner Test ${randomUUID().slice(0, 8)}`) => {
	const res = await agent()
		.post("/api/wholesale/inquiries")
		.send({
			idempotencyKey: randomUUID(),
			requestType: "quote",
			company,
			contactName: "Test Buyer",
			email: `${randomUUID().slice(0, 8)}@example.com`,
			businessType: "retailer",
			utmSource: "linkedin",
			lines: [{ categorySlug: "suits", sizes: { "38R": 10, "40R": 10, "42R": 10 } }],
		});
	expect(res.status).toBe(201);
	return res.body.data.reference as string;
};

const inAMonth = () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

const THREE_LINES = {
	currency: "USD",
	validUntil: inAMonth(),
	discountPercent: 10,
	shipping: 12_500,
	lines: [
		{ description: "Two-piece suit, navy twill", quantity: 40, unitPrice: 18_950 },
		{ description: "Waistcoat, navy twill", quantity: 25, unitPrice: 6_475 },
		{ description: "Trousers, charcoal flannel", quantity: 33, unitPrice: 7_333 },
	],
};

afterEach(() => {
	configs.DEMO_MODE = true;
});

describe("demo mode and roles", () => {
	it("hides the role switch and closes owner routes when DEMO_MODE is off", async () => {
		configs.DEMO_MODE = false;
		const visitor = agent();
		expect((await visitor.get("/api/demo/role")).status).toBe(404);
		expect((await visitor.put("/api/demo/role").send({ role: "owner" })).status).toBe(404);
		for (const path of ["/api/owner/overview", "/api/owner/inquiries", "/api/owner/inquiries/AS-Q-0000-0000"]) {
			expect((await visitor.get(path)).status).toBe(403);
		}
	});

	it("keeps owner routes closed to every role but the owner", async () => {
		const visitor = agent();
		expect((await visitor.get("/api/demo/role")).body.data.role).toBe("visitor");
		expect((await visitor.get("/api/owner/inquiries")).status).toBe(403);
		await visitor.put("/api/demo/role").send({ role: "wholesale" });
		expect((await visitor.get("/api/owner/inquiries")).status).toBe(403);
		expect((await visitor.put("/api/demo/role").send({ role: "admin" })).status).toBe(422);
	});

	it("ignores a role cookie that was not signed by the server", async () => {
		const res = await request(app).get("/api/owner/overview").set("Cookie", "as_demo_role=owner");
		expect(res.status).toBe(403);
	});
});

describe("owner pipeline", () => {
	it("shows a submitted inquiry on the board, with no manual step", async () => {
		const reference = await submitInquiry();
		const owner = await asOwner();
		const board = await owner.get("/api/owner/inquiries").query({ status: "new" });
		expect(board.status).toBe(200);
		expect(board.body.data.find((i: { reference: string }) => i.reference === reference)).toMatchObject({
			status: "new",
			totalPieces: 30,
			source: "linkedin",
			latestQuote: null,
		});
	});

	it("records each move with the owner role and time, and keeps contact secrets out of the detail", async () => {
		const reference = await submitInquiry();
		const owner = await asOwner();
		const moved = await owner
			.patch(`/api/owner/inquiries/${reference}/status`)
			.send({ status: "qualified", note: "Real buyer" });
		expect(moved.status).toBe(200);
		expect(moved.body.data.status).toBe("qualified");
		expect(moved.body.data.guestToken).toBeUndefined();
		const event = moved.body.data.events.find((e: { type: string }) => e.type === "status_changed");
		expect(event).toMatchObject({ fromStatus: "new", toStatus: "qualified", actorRole: "owner", note: "Real buyer" });
		expect(Date.parse(event.createdAt)).toBeGreaterThan(Date.now() - 60_000);

		expect((await owner.patch(`/api/owner/inquiries/${reference}/status`).send({ status: "shipped" })).status).toBe(422);
	});

	it("adds notes and follow-ups to the history", async () => {
		const reference = await submitInquiry();
		const owner = await asOwner();
		expect((await owner.post(`/api/owner/inquiries/${reference}/notes`).send({ note: "Call on Monday" })).status).toBe(201);
		const due = await owner.put(`/api/owner/inquiries/${reference}/follow-up`).send({ date: "2020-01-01" });
		expect(due.body.data.nextFollowUpAt).toBe("2020-01-01");
		const types = due.body.data.events.map((e: { type: string }) => e.type);
		expect(types).toEqual(expect.arrayContaining(["note", "follow_up", "created"]));

		const board = await owner.get("/api/owner/inquiries");
		expect(board.body.data.find((i: { reference: string }) => i.reference === reference).followUpDue).toBe(true);
		expect((await owner.post(`/api/owner/inquiries/${reference}/notes`).send({ note: "  " })).status).toBe(422);
	});

	it("counts the inquiry in the overview by source", async () => {
		await submitInquiry();
		const owner = await asOwner();
		const res = await owner.get("/api/owner/overview");
		expect(res.status).toBe(200);
		expect(res.body.data.isDemo).toBe(true);
		expect(res.body.data.newInquiries).toBeGreaterThan(0);
		expect(res.body.data.bySource.find((s: { source: string }) => s.source === "linkedin").count).toBeGreaterThan(0);
	});

	it("answers 404 for an unknown inquiry", async () => {
		const owner = await asOwner();
		expect((await owner.get("/api/owner/inquiries/AS-Q-9999-9999")).status).toBe(404);
	});
});

describe("quotations", () => {
	it("computes a 3-line quote with a 10% discount and shipping to the cent on the server", async () => {
		const reference = await submitInquiry();
		const owner = await asOwner();
		const res = await owner.post(`/api/owner/inquiries/${reference}/quotations`).send({
			...THREE_LINES,
			lines: THREE_LINES.lines.map((l) => ({ ...l, lineTotal: 1 })),
		});
		expect(res.status).toBe(201);
		// 40 × 189.50 = 7580.00; 25 × 64.75 = 1618.75; 33 × 73.33 = 2419.89; subtotal 11618.64
		// 10% discount = 1161.864 → 1161.86; total = 11618.64 − 1161.86 + 125.00 = 10581.78
		expect(res.body.data).toMatchObject({
			revision: 1,
			status: "draft",
			subtotal: 1_161_864,
			discountBps: 1000,
			discount: 116_186,
			shipping: 12_500,
			total: 1_058_178,
		});
		expect(res.body.data.lines.map((l: { lineTotal: number }) => l.lineTotal)).toEqual([758_000, 161_875, 241_989]);

		const detail = await owner.get(`/api/owner/inquiries/${reference}`);
		expect(detail.body.data.status).toBe("quoting");
	});

	it("rejects a past date, an unknown currency and a quote with no lines", async () => {
		const reference = await submitInquiry();
		const owner = await asOwner();
		const bad = await owner
			.post(`/api/owner/inquiries/${reference}/quotations`)
			.send({ ...THREE_LINES, currency: "JPY", validUntil: "2020-01-01" });
		expect(bad.status).toBe(422);
		expect(Object.keys(bad.body.errors)).toEqual(expect.arrayContaining(["currency", "validUntil"]));
		const empty = await owner.post(`/api/owner/inquiries/${reference}/quotations`).send({ ...THREE_LINES, lines: [] });
		expect(empty.status).toBe(422);
	});

	it("sends a draft (simulated), then editing it creates revision 2 and supersedes revision 1", async () => {
		const reference = await submitInquiry();
		const owner = await asOwner();
		const draft = (await owner.post(`/api/owner/inquiries/${reference}/quotations`).send(THREE_LINES)).body.data;

		const again = await owner.post(`/api/owner/inquiries/${reference}/quotations`).send(THREE_LINES);
		expect(again.status).toBe(409);

		const sent = await owner.post(`/api/owner/quotations/${draft.id}/send`);
		expect(sent.status).toBe(200);
		expect(sent.body.data.status).toBe("sent");
		expect(sent.body.data.inquiry.status).toBe("quoted");
		expect((await owner.post(`/api/owner/quotations/${draft.id}/send`)).status).toBe(409);

		const edited = await owner.put(`/api/owner/quotations/${draft.id}`).send({ ...THREE_LINES, discountPercent: 12.5 });
		expect(edited.status).toBe(200);
		expect(edited.body.data).toMatchObject({ revision: 2, status: "draft", discountBps: 1250 });

		const revisions = await QuotationModel.findAll({ where: { inquiryId: draft.inquiryId }, order: [["revision", "ASC"]] });
		expect(revisions.map((q) => [q.revision, q.status])).toEqual([
			[1, "superseded"],
			[2, "draft"],
		]);
		expect((await owner.put(`/api/owner/quotations/${draft.id}`).send(THREE_LINES)).status).toBe(409);

		const notes = await InquiryEventModel.findAll({ where: { inquiryId: draft.inquiryId, type: "quotation" } });
		expect(notes.map((e) => e.note)).toEqual(
			expect.arrayContaining([
				"Revision 1 drafted",
				"Revision 1 sent (simulated: no email left the app)",
				"Revision 2 started; revision 1 superseded",
			]),
		);

		const detail = await owner.get(`/api/owner/inquiries/${reference}`);
		expect(detail.body.data.quotations.map((q: { revision: number }) => q.revision)).toEqual([2, 1]);
	});

	it("adds the open quotation to the pipeline value", async () => {
		const reference = await submitInquiry();
		const owner = await asOwner();
		const before = (await owner.get("/api/owner/overview")).body.data;
		const usd = (o: { pipelineValue: { currency: string; total: number }[] }) =>
			o.pipelineValue.find((p) => p.currency === "USD")?.total ?? 0;
		await owner.post(`/api/owner/inquiries/${reference}/quotations`).send(THREE_LINES);
		const after = (await owner.get("/api/owner/overview")).body.data;
		expect(usd(after) - usd(before)).toBe(1_058_178);
		expect(after.quotations.draft).toBe(before.quotations.draft + 1);
	});
});
