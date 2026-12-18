//* Every storefront link in one place. Only pages that exist are linked; docs/ROADMAP.md says when the rest arrive.

/** @typedef {{ label: string, to: string }} NavLink */
/** @typedef {NavLink | { label: string, menu: "ready-to-wear" }} NavItem */

/** Header navigation, in order. The item with `menu` opens the Ready to Wear panel instead of linking. @type {NavItem[]} */
export const NAV_ITEMS = [
	{ label: "Wholesale", to: "/wholesale" },
	{ label: "Ready to Wear", menu: "ready-to-wear" },
	{ label: "Made to Measure", to: "/made-to-measure" },
	{ label: "Fabrics", to: "/fabrics" },
	{ label: "Private Label", to: "/private-label" },
	{ label: "About", to: "/about" },
];

/** The plain links of NAV_ITEMS, for the mobile menu. @type {NavLink[]} */
export const PRIMARY_LINKS = /** @type {NavLink[]} */ (NAV_ITEMS.filter((i) => "to" in i));

/** @type {{ title: string, links: NavLink[] }[]} */
export const FOOTER_COLUMNS = [
	{
		title: "Wholesale",
		links: [
			{ label: "Wholesale tailoring", to: "/wholesale" },
			{ label: "Private label", to: "/private-label" },
			{ label: "Fabric library", to: "/fabrics" },
			{ label: "Suit Studio", to: "/suit-studio" },
			{ label: "Request a quote", to: "/quote" },
		],
	},
	{
		title: "Shop",
		links: [
			{ label: "Ready to wear", to: "/products" },
			{ label: "New arrivals", to: "/products?isNew=1" },
			{ label: "Made to measure", to: "/made-to-measure" },
		],
	},
	{
		title: "About",
		links: [
			{ label: "About this prototype", to: "/about" },
			{ label: "Journal", to: "/journal" },
			{ label: "Guided demo", to: "/demo" },
			{ label: "Data and cookies", to: "/about#privacy" },
		],
	},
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

export const productPath = (slug) => `/products/${slug}`;
export const categoryPath = (slug) => `/category/${slug}`;
export const collectionPath = (slug) => `/collections/${slug}`;
export const fabricPath = (slug) => `/fabrics/${slug}`;
