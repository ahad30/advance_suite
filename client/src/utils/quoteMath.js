//* Mirrors server/src/utils/shared/quote-math.ts for the live preview only; the server's figures are the ones stored.

/**
 * @param {{ quantity: number, unitPrice: number }[]} lines unitPrice in cents
 * @param {number} discountBps 1000 = 10%
 * @param {number} shipping cents
 */
export function quoteTotals(lines, discountBps, shipping) {
	const lineTotals = lines.map((l) => (Number(l.quantity) || 0) * (Number(l.unitPrice) || 0));
	const subtotal = lineTotals.reduce((a, b) => a + b, 0);
	const discount = Math.min(subtotal, Math.max(0, Math.round((subtotal * discountBps) / 10000)));
	return { lineTotals, subtotal, discount, shipping, total: subtotal - discount + shipping };
}

/** "189.50" -> 18950; blank or invalid -> NaN so the form can flag it. */
export const toCents = (text) => {
	const value = String(text ?? "").trim();
	if (!/^\d+(\.\d{1,2})?$/.test(value)) return Number.NaN;
	return Math.round(Number(value) * 100);
};

/** 18950 -> "189.50" for an input box. */
export const fromCents = (cents) => (cents / 100).toFixed(2);
