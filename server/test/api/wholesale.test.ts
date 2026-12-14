import configs from "@configs/config";
import { app } from "./helpers";
import {
	BulkOrderInquiryModel,
	InquiryAttachmentModel,
	InquiryDraftModel,
	InquiryEventModel,
	InquiryLineModel,
	SettingModel,
} from "@models/index";
import { DEFAULT_WHOLESALE_RULES } from "@modules/wholesale/rules";
import { AttachmentServ } from "@modules/wholesale/services/attachment.serv";
import { DraftServ } from "@modules/wholesale/services/draft.serv";
import { randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import request from "supertest";
import { afterEach, describe, expect, it } from "vitest";

const guest = () => request.agent(app);

const HUNDRED_SUITS = { "36R": 14, "38R": 14, "40R": 15, "42R": 15, "44R": 14, "46R": 14, "48R": 14 };

const quote = (overrides: Record<string, unknown> = {}) => ({
	idempotencyKey: randomUUID(),
	requestType: "quote",
	company: "Zz Test Outfitters",
	contactName: "Test Buyer",
	email: "buyer@example.com",
	businessType: "retailer",
	country: "United States",
	city: "New York",
	privateLabel: true,
	lines: [
		{
			categorySlug: "suits",
			fabricSlug: "navy-twill",
			style: "Two-piece suit, notch lapel",
			sizes: HUNDRED_SUITS,
			customisation: { lapel: "notch", breasted: "single", buttons: 2, privateLabel: { brand: "Test Label" } },
		},
	],
	...overrides,
});

const PDF = Buffer.from("%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF\n");
const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13]);

const setRules = (patch: Record<string, unknown>) =>
	SettingModel.update({ value: { ...DEFAULT_WHOLESALE_RULES, ...patch } }, { where: { key: "wholesale_rules" } });

afterEach(async () => {
	await SettingModel.update({ value: DEFAULT_WHOLESALE_RULES }, { where: { key: "wholesale_rules" } });
});

describe("GET /api/wholesale/rules", () => {
	it("returns the configured demo rules, pricing and tiers", async () => {
		const res = await guest().get("/api/wholesale/rules");
		expect(res.status).toBe(200);
		expect(res.body.data.isDemo).toBe(true);
		expect(res.body.data.rules.minPiecesPerLine).toBe(20);
		expect(res.body.data.pricing.base).toBeGreaterThan(0);
		expect(res.body.data.bulkTiers.length).toBeGreaterThan(0);
	});
});

describe("POST /api/wholesale/inquiries", () => {
	it("stores a 100-suit request across 36R-48R with its lines, event and a reference", async () => {
		const res = await guest().post("/api/wholesale/inquiries").send(quote());
		expect(res.status).toBe(201);
		expect(res.body.data).toMatchObject({ requestType: "quote", totalPieces: 100, lineCount: 1, duplicate: false });
		expect(res.body.data.reference).toMatch(/^AS-Q-\d{4}-\d{4,}$/);

		const row = await BulkOrderInquiryModel.findOne({ where: { reference: res.body.data.reference } });
		expect(row).toMatchObject({ status: "new", quantity: 100, privateLabel: true, company: "Zz Test Outfitters" });
		expect(row!.guestToken).toMatch(/^[A-Za-z0-9_-]{32}$/);
		const lines = await InquiryLineModel.findAll({ where: { inquiryId: row!.id } });
		expect(lines).toHaveLength(1);
		expect(lines[0]).toMatchObject({
			categorySlug: "suits",
			fabricName: "Navy Twill",
			quantity: 100,
			sizeBreakdown: HUNDRED_SUITS,
		});
		expect(lines[0].customisation).toMatchObject({ lapel: "notch", privateLabel: { brand: "Test Label" } });
		const events = await InquiryEventModel.findAll({ where: { inquiryId: row!.id } });
		expect(events.map((e) => [e.type, e.toStatus, e.actorRole])).toEqual([["created", "new", "guest"]]);
	});

	it("does not return contact details and offers no public read route", async () => {
		const res = await guest().post("/api/wholesale/inquiries").send(quote());
		expect(JSON.stringify(res.body)).not.toContain("buyer@example.com");
		expect((await guest().get("/api/wholesale/inquiries")).status).toBe(404);
		expect((await guest().get(`/api/wholesale/inquiries/${res.body.data.reference}`)).status).toBe(404);
	});

	it("rejects a line below the configured minimum even when the client check is bypassed", async () => {
		const res = await guest()
			.post("/api/wholesale/inquiries")
			.send(quote({ lines: [{ categorySlug: "suits", sizes: { "40R": 10, "42R": 9 } }] }));
		expect(res.status).toBe(422);
		expect(res.body.errors["lines.0.sizes"]).toContain("At least 20 pieces per garment line");
	});

	it("rejects a size below the per-size minimum and unknown sizes, cloths and garment types", async () => {
		const res = await guest()
			.post("/api/wholesale/inquiries")
			.send(
				quote({
					lines: [
						{ categorySlug: "suits", fabricSlug: "no-such-cloth", sizes: { ...HUNDRED_SUITS, "50R": 3, "38S": 1 } },
						{ categorySlug: "no-such-category", sizes: HUNDRED_SUITS },
					],
				}),
			);
		expect(res.status).toBe(422);
		expect(res.body.errors["lines.0.sizes.38S"]).toContain("At least 2 pieces per size");
		expect(res.body.errors["lines.0.sizes"]).toContain("Unknown size 50R");
		expect(res.body.errors["lines.0.fabricSlug"]).toContain("Unknown cloth");
		expect(res.body.errors["lines.1.categorySlug"]).toContain("Choose a garment type");
	});

	it("reads the minimums from settings, so the owner can change them", async () => {
		await setRules({ minPiecesPerLine: 5, minPiecesPerSize: 1 });
		const res = await guest()
			.post("/api/wholesale/inquiries")
			.send(quote({ lines: [{ categorySlug: "trousers", sizes: { "32": 3, "34": 3 } }] }));
		expect(res.status).toBe(201);
		expect(res.body.data.totalPieces).toBe(6);
	});

	it("accepts a sample-only request with no garment minimum", async () => {
		const res = await guest()
			.post("/api/wholesale/inquiries")
			.send(quote({ requestType: "samples", lines: [], samples: ["navy-twill", "charcoal-flannel"] }));
		expect(res.status).toBe(201);
		expect(res.body.data).toMatchObject({ requestType: "samples", totalPieces: 0, lineCount: 0, sampleCount: 2 });
		const row = await BulkOrderInquiryModel.findOne({ where: { reference: res.body.data.reference } });
		expect(row).toMatchObject({ requestType: "samples", quantity: 0, samplesFirst: true });
	});

	it("rejects sample requests without cloths, with garment lines, or with too many cloths", async () => {
		const empty = await guest()
			.post("/api/wholesale/inquiries")
			.send(quote({ requestType: "samples", lines: [], samples: [] }));
		expect(empty.body.errors.samples).toContain("Choose at least one cloth to sample");
		const withLines = await guest()
			.post("/api/wholesale/inquiries")
			.send(quote({ requestType: "samples", samples: ["navy-twill"] }));
		expect(withLines.body.errors.lines).toContain("A sample request has no garment lines");
		await setRules({ maxSampleFabrics: 1 });
		const tooMany = await guest()
			.post("/api/wholesale/inquiries")
			.send(quote({ requestType: "samples", lines: [], samples: ["navy-twill", "charcoal-flannel"] }));
		expect(tooMany.status).toBe(422);
		expect(tooMany.body.errors.samples).toContain("Up to 1 cloths can be sampled");
	});

	it("returns the same receipt when one request is sent twice, and stores it once", async () => {
		const agent = guest();
		const body = quote();
		const first = await agent.post("/api/wholesale/inquiries").send(body);
		const second = await agent.post("/api/wholesale/inquiries").send(body);
		expect(first.status).toBe(201);
		expect(second.status).toBe(200);
		expect(second.body.data).toMatchObject({ reference: first.body.data.reference, duplicate: true });
		expect(await BulkOrderInquiryModel.count({ where: { idempotencyKey: body.idempotencyKey } })).toBe(1);
	});

	it("refuses a request key already used by another browser", async () => {
		const body = quote();
		await guest().post("/api/wholesale/inquiries").send(body);
		const other = await guest().post("/api/wholesale/inquiries").send(body);
		expect(other.status).toBe(409);
		expect(JSON.stringify(other.body)).not.toContain("AS-Q-");
	});

	it("stores simultaneous double-submits once", async () => {
		const agent = guest();
		await agent.get("/api/wholesale/draft");
		await agent.put("/api/wholesale/draft").send({ payload: {} });
		const body = quote();
		const results = await Promise.all(Array.from({ length: 5 }, () => agent.post("/api/wholesale/inquiries").send(body)));
		const references = new Set(results.map((r) => r.body.data?.reference));
		expect(results.every((r) => r.status === 200 || r.status === 201)).toBe(true);
		expect(references.size).toBe(1);
		expect(await BulkOrderInquiryModel.count({ where: { idempotencyKey: body.idempotencyKey } })).toBe(1);
	});

	it("gives simultaneous different requests unique references", async () => {
		const results = await Promise.all(
			Array.from({ length: 10 }, () => guest().post("/api/wholesale/inquiries").send(quote())),
		);
		expect(results.every((r) => r.status === 201)).toBe(true);
		expect(new Set(results.map((r) => r.body.data.reference)).size).toBe(10);
	});

	it("clears the browser's draft once the request is stored", async () => {
		const agent = guest();
		await agent.put("/api/wholesale/draft").send({ payload: { step: 7 } });
		await agent.post("/api/wholesale/inquiries").send(quote());
		expect((await agent.get("/api/wholesale/draft")).body.data).toBeNull();
	});
});

describe("guest drafts", () => {
	it("saves and resumes a draft for the same browser only", async () => {
		const a = guest();
		const b = guest();
		const saved = await a.put("/api/wholesale/draft").send({ payload: { step: 3, company: "Zz Draft Co" } });
		expect(saved.status).toBe(200);
		expect(saved.headers["set-cookie"]?.[0]).toMatch(/HttpOnly/);
		expect((await a.get("/api/wholesale/draft")).body.data.payload).toEqual({ step: 3, company: "Zz Draft Co" });
		expect((await b.get("/api/wholesale/draft")).body.data).toBeNull();
		expect((await request(app).get("/api/wholesale/draft")).body.data).toBeNull();
		await b.delete("/api/wholesale/draft");
		expect((await a.get("/api/wholesale/draft")).body.data).not.toBeNull();
		await a.delete("/api/wholesale/draft");
		expect((await a.get("/api/wholesale/draft")).body.data).toBeNull();
	});

	it("ignores a forged, unsigned guest cookie", async () => {
		const a = guest();
		await a.put("/api/wholesale/draft").send({ payload: { secret: "mine" } });
		const row = await InquiryDraftModel.findOne({ order: [["updatedAt", "DESC"]] });
		const forged = await request(app)
			.get("/api/wholesale/draft")
			.set("Cookie", `${configs.COOKIE.guestName}=${row!.guestToken}`);
		expect(forged.body.data).toBeNull();
	});

	it("rejects a draft that is not an object or is too large", async () => {
		expect(
			(
				await guest()
					.put("/api/wholesale/draft")
					.send({ payload: [1, 2] })
			).status,
		).toBe(422);
		const big = await guest()
			.put("/api/wholesale/draft")
			.send({ payload: { notes: "x".repeat(70 * 1024) } });
		expect(big.status).toBe(422);
	});

	it("hides and cleans up expired drafts", async () => {
		const a = guest();
		await a.put("/api/wholesale/draft").send({ payload: { old: true } });
		await InquiryDraftModel.update({ expiresAt: new Date(Date.now() - 1000) }, { where: {} });
		expect((await a.get("/api/wholesale/draft")).body.data).toBeNull();
		expect(await DraftServ.cleanupExpired()).toBeGreaterThan(0);
		expect(await InquiryDraftModel.count()).toBe(0);
	});
});

describe("quote attachments", () => {
	const upload = (agent: ReturnType<typeof guest>, content: Buffer, filename: string, contentType: string) =>
		agent.post("/api/wholesale/attachments").attach("file", content, { filename, contentType });

	it("stores a PDF outside the public folder and lists it only for its owner", async () => {
		const a = guest();
		const res = await upload(a, PDF, "../../tech-pack.pdf", "application/pdf");
		expect(res.status).toBe(201);
		expect(res.body.data).toMatchObject({ name: "tech-pack.pdf", type: "application/pdf", size: PDF.length });

		const row = await InquiryAttachmentModel.findByPk(res.body.data.id);
		expect(row!.storedName).toMatch(/^[0-9a-f-]{36}\.pdf$/);
		expect(fs.existsSync(path.join(configs.PRIVATE_DIR, "inquiries", row!.storedName))).toBe(true);
		expect(path.resolve(configs.PRIVATE_DIR).startsWith(path.resolve(configs.PUBLIC_DIR))).toBe(false);
		expect((await a.get(`/uploads/inquiries/${row!.storedName}`)).status).toBe(404);

		expect((await a.get("/api/wholesale/attachments")).body.data.map((f: { id: string }) => f.id)).toEqual([
			res.body.data.id,
		]);
		const b = guest();
		expect((await b.get("/api/wholesale/attachments")).body.data).toEqual([]);
		expect((await b.delete(`/api/wholesale/attachments/${res.body.data.id}`)).status).toBe(404);
		expect((await a.delete(`/api/wholesale/attachments/${res.body.data.id}`)).status).toBe(200);
		expect(fs.existsSync(path.join(configs.PRIVATE_DIR, "inquiries", row!.storedName))).toBe(false);
	});

	it("rejects files whose name, declared type and content disagree", async () => {
		const a = guest();
		expect((await upload(a, PNG, "drawing.pdf", "application/pdf")).status).toBe(422);
		expect((await upload(a, Buffer.from("MZ not an image"), "logo.png", "image/png")).status).toBe(422);
		expect((await upload(a, PDF, "spec.pdf", "image/png")).status).toBe(422);
		expect((await upload(a, PDF, "spec.exe", "application/pdf")).status).toBe(422);
		const ok = await upload(a, PNG, "logo.png", "image/png");
		expect(ok.status).toBe(201);
	});

	it("enforces the configured file count and size limits", async () => {
		await setRules({ attachments: { maxFiles: 2, maxFileBytes: 200, maxTotalBytes: 250 } });
		const a = guest();
		const big = await upload(a, Buffer.concat([PDF, Buffer.alloc(300)]), "big.pdf", "application/pdf");
		expect(big.body.errors.file[0]).toMatch(/up to 0 MB|up to/);
		expect((await upload(a, Buffer.concat([PDF, Buffer.alloc(100)]), "one.pdf", "application/pdf")).status).toBe(201);
		const total = await upload(a, Buffer.concat([PDF, Buffer.alloc(100)]), "two.pdf", "application/pdf");
		expect(total.body.errors.file[0]).toMatch(/total/);
		expect((await upload(a, PDF, "three.pdf", "application/pdf")).status).toBe(201);
		const count = await upload(a, PNG, "four.png", "image/png");
		expect(count.body.errors.file[0]).toMatch(/Up to 2 files/);
	});

	it("attaches only the submitting browser's files, which then can no longer be removed", async () => {
		const a = guest();
		const b = guest();
		const file = (await upload(a, PDF, "spec.pdf", "application/pdf")).body.data;
		const stolen = await b.post("/api/wholesale/inquiries").send(quote({ attachmentIds: [file.id] }));
		expect(stolen.status).toBe(422);
		expect(stolen.body.errors.attachmentIds).toBeDefined();

		const sent = await a.post("/api/wholesale/inquiries").send(quote({ attachmentIds: [file.id] }));
		expect(sent.status).toBe(201);
		expect(sent.body.data.attachmentCount).toBe(1);
		expect((await a.delete(`/api/wholesale/attachments/${file.id}`)).status).toBe(404);
		expect((await a.get("/api/wholesale/attachments")).body.data).toEqual([]);
	});

	it("removes files that were uploaded but never submitted", async () => {
		const a = guest();
		const file = (await upload(a, PDF, "old.pdf", "application/pdf")).body.data;
		const row = await InquiryAttachmentModel.findByPk(file.id);
		await InquiryAttachmentModel.update(
			{ createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) },
			{ where: { id: file.id }, silent: true },
		);
		expect(await AttachmentServ.cleanupAbandoned()).toBeGreaterThan(0);
		expect(await InquiryAttachmentModel.findByPk(file.id)).toBeNull();
		expect(fs.existsSync(path.join(configs.PRIVATE_DIR, "inquiries", row!.storedName))).toBe(false);
	});
});
