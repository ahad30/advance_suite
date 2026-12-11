import { assertLocalHost, assertTestTarget } from "@libs/db/test-guard";
import { slugify } from "@utils/shared/format";
import { clampDiscount, percentOf, sumCents, toCents } from "@utils/shared/money";
import { formatOrderNumber, ORDER_NUMBER_PATTERN } from "@utils/shared/order-number";
import { describe, expect, it } from "vitest";

describe("money", () => {
	it("converts dollars to cents without float drift", () => {
		expect(toCents(465)).toBe(46500);
		expect(toCents(0.1 + 0.2)).toBe(30);
		expect(toCents(19.99)).toBe(1999);
	});

	it("rounds percentages to the nearest cent", () => {
		expect(percentOf(46500, 10)).toBe(4650);
		expect(percentOf(999, 15)).toBe(150);
	});

	it("sums and clamps", () => {
		expect(sumCents([100, 250, 1])).toBe(351);
		expect(clampDiscount(5000, 3000)).toBe(3000);
		expect(clampDiscount(-10, 3000)).toBe(0);
	});
});

describe("slugify", () => {
	it.each([
		["Checks & Plaids", "checks-and-plaids"],
		["Oatmeal Bouclé Jacket", "oatmeal-boucle-jacket"],
		["  Self-Tie Silk Bow Tie!! ", "self-tie-silk-bow-tie"],
		["Midnight Shawl-Collar Dinner Jacket", "midnight-shawl-collar-dinner-jacket"],
	])("%j -> %j", (input, expected) => {
		expect(slugify(input)).toBe(expected);
	});
});

describe("order numbers", () => {
	it("formats year and zero-padded sequence", () => {
		const n = formatOrderNumber(123, new Date(Date.UTC(2026, 11, 11)));
		expect(n).toBe("AS-2026-000123");
		expect(n).toMatch(ORDER_NUMBER_PATTERN);
	});

	it("keeps growing past six digits", () => {
		expect(formatOrderNumber(1234567, new Date(Date.UTC(2027, 0, 1)))).toBe("AS-2027-1234567");
	});
});

describe("test guard", () => {
	it("accepts a local *_test database", () => {
		expect(() => assertTestTarget({ host: "127.0.0.1", database: "advance_suite_test" })).not.toThrow();
	});

	it("refuses a database whose name does not end in _test", () => {
		expect(() => assertTestTarget({ host: "localhost", database: "advance_suite" })).toThrow(/does not end in _test/);
	});

	it("refuses a remote host", () => {
		expect(() => assertLocalHost("db.example.com")).toThrow(/not allowed/);
	});
});
