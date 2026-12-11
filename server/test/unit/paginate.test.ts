import { buildPageMeta, DEFAULT_LIMIT, MAX_LIMIT, pageRequestFrom } from "@utils/db/paginate";
import { describe, expect, it } from "vitest";

describe("pageRequestFrom", () => {
	it("defaults to page 1 and the default limit", () => {
		expect(pageRequestFrom({})).toEqual({ page: 1, limit: DEFAULT_LIMIT, offset: 0 });
	});

	it("reads page and limit and computes the offset", () => {
		expect(pageRequestFrom({ page: "3", limit: "10" })).toEqual({ page: 3, limit: 10, offset: 20 });
	});

	it("caps the limit", () => {
		expect(pageRequestFrom({ limit: "5000" }).limit).toBe(MAX_LIMIT);
	});

	it.each([["0"], ["-2"], ["abc"], ["1.5"], [""]])("falls back to page 1 for %j", (page) => {
		expect(pageRequestFrom({ page }).page).toBe(1);
	});

	it("takes the last value when a param is repeated", () => {
		expect(pageRequestFrom({ page: ["2", "4"] }).page).toBe(4);
	});
});

describe("buildPageMeta", () => {
	it("rounds totalPages up", () => {
		expect(buildPageMeta(49, { page: 1, limit: 24, offset: 0 })).toEqual({ page: 1, limit: 24, total: 49, totalPages: 3 });
	});

	it("reports one page when there are no results", () => {
		expect(buildPageMeta(0, { page: 1, limit: 24, offset: 0 }).totalPages).toBe(1);
	});
});
