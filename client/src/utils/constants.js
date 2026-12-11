// Must match the SHARED block of server/src/utils/shared/constants.ts exactly; a server unit test fails if they drift.

/** @typedef {{ key: string, label: string }} Option */

/** @type {readonly Option[]} */
export const SORT_OPTIONS = [
	{ key: "newest", label: "Newest" },
	{ key: "price_asc", label: "Price: Low → High" },
	{ key: "price_desc", label: "Price: High → Low" },
	{ key: "rating", label: "Best Rated" },
	{ key: "popular", label: "Most Popular" },
];
export const DEFAULT_SORT = "newest";

/** @type {readonly Option[]} */
export const REVIEW_SORT_OPTIONS = [
	{ key: "newest", label: "Newest" },
	{ key: "highest", label: "Highest rated" },
	{ key: "lowest", label: "Lowest rated" },
];

export const SIZE_GROUPS = {
	jacket: ["36R", "38R", "40R", "42R", "44R", "46R", "48R", "38S", "40S", "42S", "40L", "42L", "44L", "46L", "48L"],
	trouser: ["28", "30", "32", "34", "36", "38", "40", "42"],
	shirt: ["14.5", "15", "15.5", "16", "16.5", "17", "17.5"],
	oneSize: ["OS"],
};
export const SIZES = [...SIZE_GROUPS.jacket, ...SIZE_GROUPS.trouser, ...SIZE_GROUPS.shirt, ...SIZE_GROUPS.oneSize];

/** @type {readonly Option[]} */
export const FITS = [
	{ key: "slim", label: "Slim" },
	{ key: "regular", label: "Regular" },
	{ key: "classic", label: "Classic" },
];

/** @type {readonly Option[]} */
export const FIT_FEEDBACK = [
	{ key: "small", label: "Runs small" },
	{ key: "true", label: "True to size" },
	{ key: "large", label: "Runs large" },
];

/** @type {readonly Option[]} */
export const ORDER_STATUSES = [
	{ key: "pending", label: "Order received" },
	{ key: "confirmed", label: "Confirmed" },
	{ key: "processing", label: "Being prepared" },
	{ key: "shipped", label: "Shipped" },
	{ key: "delivered", label: "Delivered" },
	{ key: "cancelled", label: "Cancelled" },
];

/** @type {readonly Option[]} */
export const PAYMENT_METHODS = [
	{ key: "cod", label: "Cash on delivery" },
	{ key: "stripe", label: "Card" },
	{ key: "sslcommerz", label: "SSLCommerz" },
];

/** @type {readonly Option[]} */
export const PAYMENT_STATUSES = [
	{ key: "unpaid", label: "Unpaid" },
	{ key: "paid", label: "Paid" },
	{ key: "refunded", label: "Refunded" },
	{ key: "failed", label: "Failed" },
];

/** @type {readonly Option[]} */
export const DELIVERY_METHODS = [
	{ key: "standard", label: "Standard (5–7 business days)" },
	{ key: "express", label: "Express (2–3 business days)" },
];

/** @type {readonly Option[]} */
export const MEASUREMENT_UNITS = [
	{ key: "cm", label: "Centimetres" },
	{ key: "in", label: "Inches" },
];

/** @type {readonly Option[]} */
export const BUSINESS_TYPES = [
	{ key: "retailer", label: "Retailer" },
	{ key: "corporate", label: "Corporate uniforms" },
	{ key: "wedding", label: "Wedding party" },
	{ key: "hospitality", label: "Hospitality" },
	{ key: "other", label: "Other" },
];

export const LOW_STOCK_THRESHOLD = 3;
export const MIN_BULK_PIECES = 10;
export const MIN_SEARCH_LENGTH = 2;

/**
 * Display label for a key in one of the option lists above; falls back to the key so nothing renders blank.
 * @param {readonly Option[]} options
 * @param {string} key
 * @returns {string}
 */
export const labelFor = (options, key) => options.find((o) => o.key === key)?.label ?? key;
