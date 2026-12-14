import { describe, expect, it } from "vitest";
import { checkCompany, checkLine, distributeEvenly, lineTotal, sizesFor, tierFor } from "./quoteRules";

const RULES = { minPiecesPerLine: 20, minPiecesPerSize: 2 };
const TIERS = [
	{ minQty: 10, discountPct: 10 },
	{ minQty: 50, discountPct: 20 },
	{ minQty: 100, discountPct: 25 },
];

describe("quoteRules", () => {
	it("orders each garment type in its own size run", () => {
		expect(sizesFor("suits")).toContain("40R");
		expect(sizesFor("trousers")).toContain("32");
		expect(sizesFor("shirts")).toContain("15.5");
		expect(sizesFor("accessories")).toEqual(["OS"]);
		expect(sizesFor("unknown")).toContain("40R");
	});

	it("spreads 100 suits over 36R–48R with the remainder in the middle", () => {
		const run = ["36R", "38R", "40R", "42R", "44R", "46R", "48R"];
		const sizes = distributeEvenly(100, run);
		expect(sizes).toEqual({ "36R": 14, "38R": 14, "40R": 15, "42R": 15, "44R": 14, "46R": 14, "48R": 14 });
		expect(lineTotal(sizes)).toBe(100);
		expect(distributeEvenly(3, run)).toEqual({ "40R": 1, "42R": 1, "44R": 1 });
		expect(distributeEvenly(0, run)).toEqual({});
	});

	it("flags a line under the minimum and a size under the per-size minimum", () => {
		expect(checkLine({ sizes: { "40R": 19 } }, RULES).lineError).toMatch(/20 pieces/);
		const { lineError, sizeErrors } = checkLine({ sizes: { "40R": 19, "42R": 1 } }, RULES);
		expect(lineError).toBeNull();
		expect(sizeErrors).toEqual({ "42R": "At least 2 per size" });
		expect(checkLine({ sizes: { "40R": 20, "42R": 0 } }, RULES)).toEqual({ total: 20, lineError: null, sizeErrors: {} });
	});

	it("follows the configured minimums instead of fixed numbers", () => {
		expect(checkLine({ sizes: { "40R": 10 } }, { minPiecesPerLine: 10, minPiecesPerSize: 1 }).lineError).toBeNull();
	});

	it("finds the highest volume tier reached", () => {
		expect(tierFor(9, TIERS)).toBeNull();
		expect(tierFor(60, TIERS)?.discountPct).toBe(20);
		expect(tierFor(100, TIERS)?.discountPct).toBe(25);
	});

	it("checks the company details the server requires", () => {
		expect(Object.keys(checkCompany({}))).toEqual(["company", "contactName", "email", "businessType"]);
		expect(
			checkCompany({ company: "Fictional Co", contactName: "Demo Buyer", email: "a@b.example", businessType: "retailer" }),
		).toEqual({});
		expect(
			checkCompany({ company: "Fictional Co", contactName: "Demo Buyer", email: "not-an-email", businessType: "retailer" }),
		).toHaveProperty("email");
	});
});
