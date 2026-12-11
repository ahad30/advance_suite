import * as server from "@utils/shared/constants";
import { describe, expect, it } from "vitest";

//* The client keeps its own copy of these lists; this fails the build the moment the two disagree
const SHARED = [
	"SORT_OPTIONS",
	"DEFAULT_SORT",
	"REVIEW_SORT_OPTIONS",
	"SIZE_GROUPS",
	"SIZES",
	"FITS",
	"FIT_FEEDBACK",
	"ORDER_STATUSES",
	"PAYMENT_METHODS",
	"PAYMENT_STATUSES",
	"DELIVERY_METHODS",
	"MEASUREMENT_UNITS",
	"BUSINESS_TYPES",
	"LOW_STOCK_THRESHOLD",
	"MIN_BULK_PIECES",
	"MIN_SEARCH_LENGTH",
] as const;

describe("client/server constants", async () => {
	const client: Record<string, unknown> = await import("../../../client/src/utils/constants.js");

	it.each(SHARED)("%s matches", (name) => {
		expect(client[name], `${name} is missing from client/src/utils/constants.js`).toBeDefined();
		expect(client[name]).toEqual((server as Record<string, unknown>)[name]);
	});

	it("labels every sort key in human words, never the raw key", () => {
		for (const option of server.SORT_OPTIONS) {
			expect(option.label).not.toBe(option.key);
			expect(option.label).not.toMatch(/_|:(asc|desc)\b/);
		}
	});
});
