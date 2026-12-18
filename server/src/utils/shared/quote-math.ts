//* Quotation totals in integer cents; the server is the only place these are computed for storage.

export interface QuoteLineInput {
	quantity: number;
	unitPrice: number;
}

export interface QuoteTotals {
	lineTotals: number[];
	subtotal: number;
	discount: number;
	shipping: number;
	total: number;
}

/** Discount is in basis points (1000 = 10%), rounded half-up to the cent and never more than the subtotal. */
export function quoteTotals(lines: QuoteLineInput[], discountBps: number, shipping: number): QuoteTotals {
	const lineTotals = lines.map((l) => l.quantity * l.unitPrice);
	const subtotal = lineTotals.reduce((a, b) => a + b, 0);
	const discount = Math.min(subtotal, Math.max(0, Math.round((subtotal * discountBps) / 10000)));
	return { lineTotals, subtotal, discount, shipping, total: subtotal - discount + shipping };
}
