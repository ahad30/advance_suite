import { describe, expect, it } from "vitest";
import { labelFor, SORT_OPTIONS } from "./constants";
import { formatDate, formatMoney } from "./formatters";

describe("formatMoney", () => {
	it.each([
		[46500, "$465"],
		[46550, "$465.50"],
		[99, "$0.99"],
		[0, "$0"],
		[123456700, "$1,234,567"],
	])("%i cents -> %s", (cents, expected) => {
		expect(formatMoney(cents)).toBe(expected);
	});

	it("formats other currencies", () => {
		expect(formatMoney(150000, "EUR", "en-IE")).toBe("€1,500");
	});
});

describe("formatDate", () => {
	it("writes the month in words", () => {
		expect(formatDate("2026-12-11T10:00:00Z")).toBe("11 December 2026");
	});
});

describe("labelFor", () => {
	it("returns the human label for a sort key", () => {
		expect(labelFor(SORT_OPTIONS, "price_asc")).toBe("Price: Low → High");
	});

	it("falls back to the key for unknown values", () => {
		expect(labelFor(SORT_OPTIONS, "mystery")).toBe("mystery");
	});
});
