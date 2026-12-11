const HEX = /^#?([0-9a-f]{6})$/i;

export function hexToRgb(hex: string): [number, number, number] | null {
	const m = HEX.exec(hex.trim());
	if (!m) return null;
	const n = parseInt(m[1], 16);
	return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/**
 * How different two colours look, from 0 (same) to about 765 (black vs white).
 * Uses the "redmean" weighting, which tracks the eye far better than plain RGB distance for this little effort.
 */
export function colorDistance(a: string, b: string): number {
	const x = hexToRgb(a);
	const y = hexToRgb(b);
	if (!x || !y) return Number.POSITIVE_INFINITY;
	const rMean = (x[0] + y[0]) / 2;
	const dr = x[0] - y[0];
	const dg = x[1] - y[1];
	const db = x[2] - y[2];
	return Math.sqrt((2 + rMean / 256) * dr * dr + 4 * dg * dg + (2 + (255 - rMean) / 256) * db * db);
}
