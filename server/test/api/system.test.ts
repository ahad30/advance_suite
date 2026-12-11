import { describe, expect, it } from "vitest";
import { ALLOWED_ORIGIN, api } from "./helpers";

describe("health", () => {
	it.each(["/api/health", "/health"])("GET %s reports the database as connected", async (path) => {
		const res = await api().get(path);
		expect(res.status).toBe(200);
		expect(res.body).toMatchObject({ success: true, message: null, data: { status: "ok", database: "connected" } });
	});
});

describe("error envelope", () => {
	it("returns 404 in the standard shape for an unknown route", async () => {
		const res = await api().get("/api/does-not-exist");
		expect(res.status).toBe(404);
		expect(res.body).toEqual({ success: false, message: "Route GET /api/does-not-exist not found" });
	});

	it("returns 400 for malformed JSON", async () => {
		const res = await api().post("/api/health").set("Content-Type", "application/json").send("{bad json");
		expect(res.status).toBe(400);
		expect(res.body).toEqual({ success: false, message: "Request body is not valid JSON." });
	});
});

describe("security headers and CORS", () => {
	it("allows the configured origin with credentials", async () => {
		const res = await api().get("/api/health").set("Origin", ALLOWED_ORIGIN);
		expect(res.headers["access-control-allow-origin"]).toBe(ALLOWED_ORIGIN);
		expect(res.headers["access-control-allow-credentials"]).toBe("true");
	});

	it("does not allow other origins", async () => {
		const res = await api().get("/api/health").set("Origin", "https://evil.example");
		expect(res.headers["access-control-allow-origin"]).toBeUndefined();
	});

	it("sends helmet headers and hides the framework", async () => {
		const res = await api().get("/api/health");
		expect(res.headers["x-content-type-options"]).toBe("nosniff");
		expect(res.headers["x-powered-by"]).toBeUndefined();
	});

	it("ignores a forged guest cookie", async () => {
		const res = await api().get("/api/health").set("Cookie", "as_guest=s%3Aforged.signature");
		expect(res.status).toBe(200);
	});
});
