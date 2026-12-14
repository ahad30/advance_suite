import { SIZE_GROUPS } from "@/utils/constants";

/**
 * @typedef {object} WholesaleRules Demonstration values from the server's `settings`, never hard-coded here
 * @property {number} minPiecesPerLine
 * @property {number} minPiecesPerSize
 * @property {number} maxLines
 * @property {number} maxSampleFabrics
 * @property {number} draftDays
 * @property {string[]} currencies
 * @property {{ maxFiles: number, maxFileBytes: number, maxTotalBytes: number }} attachments
 */

/** @typedef {{ minQty: number, discountPct: number }} BulkTier */

/** Which size run each garment type is ordered in. */
export const SIZE_GROUP_BY_CATEGORY = {
	suits: "jacket",
	solids: "jacket",
	"checks-and-plaids": "jacket",
	"textured-weaves": "jacket",
	evening: "jacket",
	waistcoats: "jacket",
	trousers: "trouser",
	shirts: "shirt",
	accessories: "oneSize",
};

/** @param {string} categorySlug */
export const sizesFor = (categorySlug) => SIZE_GROUPS[SIZE_GROUP_BY_CATEGORY[categorySlug] ?? "jacket"];

/** @param {Record<string, number>} sizes */
export const lineTotal = (sizes) => Object.values(sizes ?? {}).reduce((sum, q) => sum + (Number(q) || 0), 0);

/**
 * Spreads `total` pieces as evenly as possible over `sizes`, giving the remainder to the middle sizes first.
 * @param {number} total
 * @param {string[]} sizes
 * @returns {Record<string, number>}
 */
export function distributeEvenly(total, sizes) {
	if (!sizes.length || total <= 0) return {};
	const base = Math.floor(total / sizes.length);
	let rest = total - base * sizes.length;
	const middleOut = [...sizes.keys()].sort(
		(a, b) => Math.abs(a - (sizes.length - 1) / 2) - Math.abs(b - (sizes.length - 1) / 2) || a - b,
	);
	const result = Object.fromEntries(sizes.map((s) => [s, base]));
	for (const i of middleOut) {
		if (rest === 0) break;
		result[sizes[i]] += 1;
		rest -= 1;
	}
	return Object.fromEntries(Object.entries(result).filter(([, q]) => q > 0));
}

/**
 * The per-line checks the server also makes, so the builder can warn before sending.
 * @param {{ sizes: Record<string, number> }} line
 * @param {WholesaleRules} rules
 * @returns {{ total: number, lineError: string | null, sizeErrors: Record<string, string> }}
 */
export function checkLine(line, rules) {
	const total = lineTotal(line.sizes);
	/** @type {Record<string, string>} */
	const sizeErrors = {};
	for (const [size, qty] of Object.entries(line.sizes ?? {})) {
		if (qty > 0 && qty < rules.minPiecesPerSize) sizeErrors[size] = `At least ${rules.minPiecesPerSize} per size`;
	}
	const lineError = total < rules.minPiecesPerLine ? `At least ${rules.minPiecesPerLine} pieces per garment line` : null;
	return { total, lineError, sizeErrors };
}

/**
 * The volume tier a quantity falls into, or null below the first tier.
 * @param {number} quantity
 * @param {BulkTier[]} tiers
 */
export const tierFor = (quantity, tiers) =>
	[...(tiers ?? [])].sort((a, b) => b.minQty - a.minQty).find((t) => quantity >= t.minQty) ?? null;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Field errors for the company step, keyed like the server's (`company`, `email`…).
 * @param {Record<string, string>} company
 */
export function checkCompany(company) {
	/** @type {Record<string, string>} */
	const errors = {};
	if ((company.company ?? "").trim().length < 2) errors.company = "Company is required";
	if ((company.contactName ?? "").trim().length < 2) errors.contactName = "Contact name is required";
	if (!EMAIL.test((company.email ?? "").trim())) errors.email = "Enter a valid email address";
	if (!company.businessType) errors.businessType = "Choose a business type";
	return errors;
}
