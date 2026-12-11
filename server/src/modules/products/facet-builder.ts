export interface FacetOption {
	value: string;
	label: string;
	count: number;
	hex?: string;
}

export interface PriceBucket {
	min: number;
	max: number;
	count: number;
}

const PRICE_STEP = 5_000;

/**
 * Splits prices (cents) into up to `n` ranges with edges rounded to $50, so the slider shows "$200 – $250", never "$213.37".
 * Every price lands in exactly one bucket; the last bucket includes its upper edge.
 */
export function buildPriceBuckets(prices: number[], n = 5): PriceBucket[] {
	if (prices.length === 0) return [];
	const lo = Math.floor(Math.min(...prices) / PRICE_STEP) * PRICE_STEP;
	const hi = Math.max(Math.ceil(Math.max(...prices) / PRICE_STEP) * PRICE_STEP, lo + PRICE_STEP);
	const width = Math.max(PRICE_STEP, Math.ceil((hi - lo) / n / PRICE_STEP) * PRICE_STEP);

	const buckets: PriceBucket[] = [];
	for (let min = lo; min < hi; min += width) buckets.push({ min, max: Math.min(min + width, hi), count: 0 });
	for (const price of prices) {
		const i = Math.min(Math.floor((price - lo) / width), buckets.length - 1);
		buckets[i].count++;
	}
	return buckets;
}

/**
 * Adds a zero-count option for every selected value the counts no longer contain,
 * so a ticked filter never disappears from the sidebar while it is still applied.
 */
export function withSelected(
	options: FacetOption[],
	selected: string[],
	labelOf: (value: string) => string = (v) => v,
): FacetOption[] {
	const present = new Set(options.map((o) => o.value));
	const missing = selected.filter((v) => !present.has(v)).map((value) => ({ value, label: labelOf(value), count: 0 }));
	return [...options, ...missing];
}
