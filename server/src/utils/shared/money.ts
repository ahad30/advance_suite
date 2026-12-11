//* All money is stored and computed as integer minor units (cents); only the client formats it for display.

/** Percentage of an amount in cents, rounded half-up to the nearest cent. */
export const percentOf = (amountCents: number, percent: number): number => Math.round((amountCents * percent) / 100);

/** Sum of integer cent amounts. */
export const sumCents = (amounts: number[]): number => amounts.reduce((a, b) => a + b, 0);

/** Converts dollars (e.g. 465 or 465.5) to cents without floating-point drift. */
export const toCents = (dollars: number): number => Math.round(dollars * 100);

/** Clamps a discount so it never exceeds the amount it applies to and is never negative. */
export const clampDiscount = (discountCents: number, subtotalCents: number): number =>
	Math.max(0, Math.min(discountCents, subtotalCents));
