//* Every storefront link in one place, matching the route map in PHASE1_PLAN.md §4. Pages arrive milestone by milestone.

/** @typedef {{ label: string, to: string }} NavLink */

/** Top-level links next to the "Shop" mega menu. @type {NavLink[]} */
export const PRIMARY_LINKS = [
	{ label: "Made to Measure", to: "/made-to-measure" },
	{ label: "Fabrics", to: "/fabrics" },
	{ label: "Bulk Orders", to: "/bulk-orders" },
	{ label: "Journal", to: "/journal" },
];

/** @type {{ title: string, links: NavLink[] }[]} */
export const FOOTER_COLUMNS = [
	{
		title: "Shop",
		links: [
			{ label: "All products", to: "/products" },
			{ label: "New arrivals", to: "/products?isNew=1" },
			{ label: "Made to measure", to: "/made-to-measure" },
			{ label: "Fabric library", to: "/fabrics" },
			{ label: "Bulk orders", to: "/bulk-orders" },
		],
	},
	{
		title: "About",
		links: [
			{ label: "Our story", to: "/our-story" },
			{ label: "Journal", to: "/journal" },
			{ label: "Contact", to: "/contact" },
		],
	},
	{
		title: "Help",
		links: [
			{ label: "FAQ", to: "/faq" },
			{ label: "Size guide", to: "/size-guide" },
			{ label: "Shipping", to: "/shipping" },
			{ label: "Returns", to: "/returns" },
			{ label: "Track an order", to: "/order/track" },
		],
	},
];

/** @type {NavLink[]} */
export const LEGAL_LINKS = [
	{ label: "Privacy", to: "/privacy" },
	{ label: "Terms", to: "/terms" },
];

/**
 * Social profiles, shown only when their address is set in client/.env, so the footer never links to an account
 * that does not exist.
 * @type {{ label: string, href: string }[]}
 */
export const SOCIAL_LINKS = [
	{ label: "Instagram", href: import.meta.env.VITE_SOCIAL_INSTAGRAM },
	{ label: "Facebook", href: import.meta.env.VITE_SOCIAL_FACEBOOK },
	{ label: "Pinterest", href: import.meta.env.VITE_SOCIAL_PINTEREST },
	{ label: "YouTube", href: import.meta.env.VITE_SOCIAL_YOUTUBE },
].filter((s) => typeof s.href === "string" && /^https:\/\//.test(s.href));

export const categoryPath = (slug) => `/category/${slug}`;
export const collectionPath = (slug) => `/collections/${slug}`;
export const fabricPath = (slug) => `/fabrics/${slug}`;
