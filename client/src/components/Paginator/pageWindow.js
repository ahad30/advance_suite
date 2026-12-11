/**
 * Which page numbers to show: always the first and last, the current page with `around` neighbours each side,
 * and "gap" where pages are skipped. pageWindow(6, 12) -> [1, "gap", 5, 6, 7, "gap", 12]
 * @param {number} current
 * @param {number} total
 * @param {number} [around]
 * @returns {(number | "gap")[]}
 */
export function pageWindow(current, total, around = 1) {
	if (total <= 1) return [1];
	const pages = new Set([1, total]);
	for (let p = current - around; p <= current + around; p++) if (p >= 1 && p <= total) pages.add(p);
	const sorted = [...pages].sort((a, b) => a - b);
	/** @type {(number | "gap")[]} */
	const out = [];
	sorted.forEach((p, i) => {
		const prev = sorted[i - 1];
		if (prev !== undefined && p - prev === 2) out.push(prev + 1);
		else if (prev !== undefined && p - prev > 2) out.push("gap");
		out.push(p);
	});
	return out;
}
