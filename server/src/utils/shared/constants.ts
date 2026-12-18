//! Everything in the SHARED block must match client/src/utils/constants.js exactly; test/unit/constants-drift.test.ts enforces it.

// ---- SHARED ----

export const SORT_OPTIONS = [
	{ key: "newest", label: "Newest" },
	{ key: "price_asc", label: "Price: Low → High" },
	{ key: "price_desc", label: "Price: High → Low" },
	{ key: "rating", label: "Best Rated" },
	{ key: "popular", label: "Most Popular" },
] as const;
export const DEFAULT_SORT = "newest";

export const REVIEW_SORT_OPTIONS = [
	{ key: "newest", label: "Newest" },
	{ key: "highest", label: "Highest rated" },
	{ key: "lowest", label: "Lowest rated" },
] as const;

export const SIZE_GROUPS = {
	jacket: ["36R", "38R", "40R", "42R", "44R", "46R", "48R", "38S", "40S", "42S", "40L", "42L", "44L", "46L", "48L"],
	trouser: ["28", "30", "32", "34", "36", "38", "40", "42"],
	shirt: ["14.5", "15", "15.5", "16", "16.5", "17", "17.5"],
	oneSize: ["OS"],
} as const;
export const SIZES = [...SIZE_GROUPS.jacket, ...SIZE_GROUPS.trouser, ...SIZE_GROUPS.shirt, ...SIZE_GROUPS.oneSize] as const;

export const FITS = [
	{ key: "slim", label: "Slim" },
	{ key: "regular", label: "Regular" },
	{ key: "classic", label: "Classic" },
] as const;

export const FIT_FEEDBACK = [
	{ key: "small", label: "Runs small" },
	{ key: "true", label: "True to size" },
	{ key: "large", label: "Runs large" },
] as const;

export const ORDER_STATUSES = [
	{ key: "pending", label: "Order received" },
	{ key: "confirmed", label: "Confirmed" },
	{ key: "processing", label: "Being prepared" },
	{ key: "shipped", label: "Shipped" },
	{ key: "delivered", label: "Delivered" },
	{ key: "cancelled", label: "Cancelled" },
] as const;

export const PAYMENT_METHODS = [
	{ key: "cod", label: "Cash on delivery" },
	{ key: "stripe", label: "Card" },
	{ key: "sslcommerz", label: "SSLCommerz" },
] as const;

export const PAYMENT_STATUSES = [
	{ key: "unpaid", label: "Unpaid" },
	{ key: "paid", label: "Paid" },
	{ key: "refunded", label: "Refunded" },
	{ key: "failed", label: "Failed" },
] as const;

export const DELIVERY_METHODS = [
	{ key: "standard", label: "Standard (5–7 business days)" },
	{ key: "express", label: "Express (2–3 business days)" },
] as const;

export const MEASUREMENT_UNITS = [
	{ key: "cm", label: "Centimetres" },
	{ key: "in", label: "Inches" },
] as const;

export const BUSINESS_TYPES = [
	{ key: "retailer", label: "Retailer" },
	{ key: "corporate", label: "Corporate uniforms" },
	{ key: "wedding", label: "Wedding party" },
	{ key: "hospitality", label: "Hospitality" },
	{ key: "other", label: "Other" },
] as const;

export const LOW_STOCK_THRESHOLD = 3;
export const MIN_BULK_PIECES = 10;
export const MIN_SEARCH_LENGTH = 2;

// ---- SERVER ONLY ----

export const PRODUCT_STATUSES = ["draft", "active", "archived"] as const;
export const IMAGE_TYPES = ["front", "back", "detail", "lifestyle"] as const;
export const COUPON_TYPES = ["percent", "fixed"] as const;
export const CART_STATUSES = ["active", "merged", "converted"] as const;
export const INQUIRY_STATUSES = ["new", "qualified", "quoting", "quoted", "negotiating", "won", "lost", "archived"] as const;
export const INQUIRY_REQUEST_TYPES = ["quote", "samples"] as const;
export const ATTACHMENT_MIME_TYPES = ["application/pdf", "image/png", "image/jpeg"] as const;
export const INQUIRY_EVENT_TYPES = ["created", "status_changed", "note", "follow_up", "quotation"] as const;
export const QUOTATION_STATUSES = ["draft", "sent", "accepted", "declined", "expired", "superseded"] as const;
export const DEMO_ROLES = ["visitor", "owner", "wholesale", "retail"] as const;
export const ACTOR_ROLES = ["system", "guest", "owner"] as const;
export const MTM_STATUSES = ["new", "contacted", "fitting_booked", "in_production", "completed", "cancelled"] as const;
export const CONTACT_STATUSES = ["new", "replied", "closed"] as const;

const keys = <T extends readonly { key: string }[]>(list: T) => list.map((o) => o.key) as unknown as readonly T[number]["key"][];

export const SORT_KEYS = keys(SORT_OPTIONS);
export const REVIEW_SORT_KEYS = keys(REVIEW_SORT_OPTIONS);
export const FIT_KEYS = keys(FITS);
export const FIT_FEEDBACK_KEYS = keys(FIT_FEEDBACK);
export const ORDER_STATUS_KEYS = keys(ORDER_STATUSES);
export const PAYMENT_METHOD_KEYS = keys(PAYMENT_METHODS);
export const PAYMENT_STATUS_KEYS = keys(PAYMENT_STATUSES);
export const DELIVERY_METHOD_KEYS = keys(DELIVERY_METHODS);
export const MEASUREMENT_UNIT_KEYS = keys(MEASUREMENT_UNITS);
export const BUSINESS_TYPE_KEYS = keys(BUSINESS_TYPES);

export type SortKey = (typeof SORT_KEYS)[number];
export type Size = (typeof SIZES)[number];
export type Fit = (typeof FIT_KEYS)[number];
export type FitFeedback = (typeof FIT_FEEDBACK_KEYS)[number];
export type OrderStatus = (typeof ORDER_STATUS_KEYS)[number];
export type PaymentMethod = (typeof PAYMENT_METHOD_KEYS)[number];
export type PaymentStatus = (typeof PAYMENT_STATUS_KEYS)[number];
export type DeliveryMethod = (typeof DELIVERY_METHOD_KEYS)[number];
export type MeasurementUnit = (typeof MEASUREMENT_UNIT_KEYS)[number];
export type BusinessType = (typeof BUSINESS_TYPE_KEYS)[number];
export type ProductStatus = (typeof PRODUCT_STATUSES)[number];
export type ImageType = (typeof IMAGE_TYPES)[number];
export type CouponType = (typeof COUPON_TYPES)[number];
export type CartStatus = (typeof CART_STATUSES)[number];
export type InquiryStatus = (typeof INQUIRY_STATUSES)[number];
export type InquiryRequestType = (typeof INQUIRY_REQUEST_TYPES)[number];
export type AttachmentMimeType = (typeof ATTACHMENT_MIME_TYPES)[number];
export type InquiryEventType = (typeof INQUIRY_EVENT_TYPES)[number];
export type ActorRole = (typeof ACTOR_ROLES)[number];
export type QuotationStatus = (typeof QUOTATION_STATUSES)[number];
export type DemoRole = (typeof DEMO_ROLES)[number];
export type MtmStatus = (typeof MTM_STATUSES)[number];
export type ContactStatus = (typeof CONTACT_STATUSES)[number];
