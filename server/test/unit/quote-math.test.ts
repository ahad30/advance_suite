import { quoteTotals } from "@utils/shared/quote-math";
import { describe, expect, it } from "vitest";

describe("quoteTotals", () => {
	it("rounds a percentage discount half-up to the cent", () => {
		const t = quoteTotals([{ quantity: 3, unitPrice: 3333 }], 1250, 0);
		expect(t).toMatchObject({ subtotal: 9999, discount: 1250, total: 8749 });
	});

	it("adds shipping after the discount and never discounts past zero", () => {
		expect(quoteTotals([{ quantity: 1, unitPrice: 1000 }], 10000, 500)).toMatchObject({ discount: 1000, total: 500 });
		expect(quoteTotals([], 1000, 700)).toMatchObject({ subtotal: 0, discount: 0, total: 700 });
	});
});
