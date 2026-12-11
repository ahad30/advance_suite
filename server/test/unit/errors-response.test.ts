import { sendError, sendOk } from "@utils/server/response";
import { ConflictError, fieldError, normalizeError, summarizeFieldErrors } from "@utils/shared/app-errors";
import { validate } from "@utils/validation/validate";
import type { Response } from "express";
import { describe, expect, it } from "vitest";
import { z } from "zod";

function fakeRes() {
	const res = { statusCode: 0, body: undefined as unknown };
	const api = {
		status(code: number) {
			res.statusCode = code;
			return api;
		},
		json(body: unknown) {
			res.body = body;
			return api;
		},
	};
	return { res, api: api as unknown as Response };
}

describe("response envelope", () => {
	it("wraps data with success true and a null message", () => {
		const { res, api } = fakeRes();
		sendOk(api, { data: { id: 1 } });
		expect(res).toEqual({ statusCode: 200, body: { success: true, message: null, data: { id: 1 } } });
	});

	it("includes meta only when given", () => {
		const { res, api } = fakeRes();
		sendOk(api, { data: [], meta: { page: 1, limit: 24, total: 0, totalPages: 1 } });
		expect(res.body).toMatchObject({ meta: { total: 0 } });
	});

	it("sends field errors with a 422", () => {
		const { res, api } = fakeRes();
		sendError(api, fieldError("email", "Email is required"));
		expect(res).toEqual({
			statusCode: 422,
			body: { success: false, message: "Email is required", errors: { email: ["Email is required"] } },
		});
	});

	it("never leaks an unknown error's message", () => {
		const { res, api } = fakeRes();
		sendError(api, new Error("password authentication failed for user postgres"));
		expect(res).toEqual({ statusCode: 500, body: { success: false, message: "Something went wrong" } });
	});

	it("passes details through for conflicts", () => {
		const { res, api } = fakeRes();
		sendError(api, new ConflictError({ message: "Out of stock", details: [{ sku: "X" }] }));
		expect(res.body).toEqual({ success: false, message: "Out of stock", details: [{ sku: "X" }] });
	});
});

describe("normalizeError", () => {
	it("maps body-parser JSON errors to 400", () => {
		expect(normalizeError({ type: "entity.parse.failed" }).statusCode).toBe(400);
	});

	it("maps unique violations to 409", () => {
		expect(normalizeError({ name: "SequelizeUniqueConstraintError" }).statusCode).toBe(409);
	});
});

describe("validate", () => {
	const schema = z.object({ email: z.string().email("Enter a valid email"), qty: z.number().int().min(1, "At least 1") });

	it("returns parsed data", () => {
		expect(validate(schema, { email: "a@b.co", qty: 2 })).toEqual({ email: "a@b.co", qty: 2 });
	});

	it("collects every field error under its path", () => {
		try {
			validate(schema, { email: "nope", qty: 0 });
			expect.unreachable();
		} catch (err) {
			const e = normalizeError(err);
			expect(e.statusCode).toBe(422);
			expect(e.errors).toEqual({ email: ["Enter a valid email"], qty: ["At least 1"] });
			expect(e.message).toBe("Enter a valid email (and 1 more error)");
		}
	});

	it("summarises an empty error map", () => {
		expect(summarizeFieldErrors({})).toBe("The given data was invalid.");
	});
});
