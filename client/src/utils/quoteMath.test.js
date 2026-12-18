import { describe, expect, it } from "vitest";
import { fromCents, quoteTotals, toCents } from "./quoteMath";

describe("quoteTotals", () => {
	it("matches the server's hand-checked 3-line example to the cent", () => {
		const t = quoteTotals(
			[
				{ quantity: 40, unitPrice: 18950 },
				{ quantity: 25, unitPrice: 6475 },
				{ quantity: 33, unitPrice: 7333 },
			],
			1000,
			12500,
		);
		expect(t).toMatchObject({ subtotal: 1161864, discount: 116186, total: 1058178 });
	});
});

describe("toCents and fromCents", () => {
	it("reads prices typed with up to two decimals", () => {
		expect(toCents("189.5")).toBe(18950);
		expect(toCents("0")).toBe(0);
		expect(toCents("12.345")).toBeNaN();
		expect(toCents("")).toBeNaN();
		expect(fromCents(18950)).toBe("189.50");
	});
});
