import { describe, expect, it } from "vitest";
import { activeFilterCount, clearFilters, facetQuery, productQuery, toggleListParam, withParam } from "./catalogParams";

const params = (s) => new URLSearchParams(s);

describe("catalogParams", () => {
	it("toggles one value of a list filter and returns to page 1", () => {
		const on = toggleListParam(params("size=40R&page=3"), "size", "42R");
		expect(on.get("size")).toBe("40R,42R");
		expect(on.has("page")).toBe(false);
		expect(toggleListParam(on, "size", "40R").get("size")).toBe("42R");
		expect(toggleListParam(params("size=40R"), "size", "40R").has("size")).toBe(false);
	});

	it("sets or removes a single filter", () => {
		expect(withParam(params("q=navy&page=2"), "q", "tweed").toString()).toBe("q=tweed");
		expect(withParam(params("q=navy"), "q", "").has("q")).toBe(false);
	});

	it("clears filters but keeps the sort order", () => {
		expect(clearFilters(params("size=40R&fit=slim&sort=price_asc&page=2")).toString()).toBe("sort=price_asc");
	});

	it("counts each selected value", () => {
		expect(activeFilterCount(params("size=40R,42R&fit=slim&fabric=navy-twill&q=navy&sort=newest"))).toBe(4);
	});

	it("builds the API query, with route filters winning over the URL", () => {
		const query = productQuery(params("category=suits&size=40R&page=2&sort=price_desc&utm_source=x"), { category: "shirts" });
		expect(query).toEqual({ limit: 24, page: 2, category: "shirts", size: "40R", sort: "price_desc" });
		expect(facetQuery(query)).toEqual({ category: "shirts", size: "40R" });
	});

	it("falls back to page 1 for a page that is not a positive number", () => {
		expect(productQuery(params("page=abc")).page).toBe(1);
		expect(productQuery(params("page=-2")).page).toBe(1);
	});
});
