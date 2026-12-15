/**
 * The home hero's three slides, wholesale first. Scenes are drawn locally until the photography slots in
 * heroAssets.js are filled.
 */

/**
 * @typedef {object} HeroCta
 * @property {string} label
 * @property {string} to
 * @property {string} testId
 */

/**
 * @typedef {object} HeroSlide
 * @property {"wholesale" | "retail" | "studio"} key
 * @property {string} short Name in the slide picker
 * @property {string} eyebrow
 * @property {string[]} title One entry per line
 * @property {string} text
 * @property {"dark" | "light"} tone
 * @property {HeroCta} primary
 * @property {HeroCta} secondary
 * @property {{ desktop?: string, mobile?: string }} photo Slots in heroAssets.js
 */

/** @type {HeroSlide[]} */
export const HERO_SLIDES = [
	{
		key: "wholesale",
		short: "Wholesale",
		eyebrow: "Wholesale · Private label",
		title: ["Your Brand.", "Our Craft."],
		text: "From your first design to the final stitch, explore a smarter way to create garments that represent your vision.",
		tone: "dark",
		primary: { label: "Create your collection", to: "/quote", testId: "hero-quote" },
		secondary: { label: "Explore private label", to: "/private-label", testId: "hero-private-label" },
		photo: { desktop: "wholesaleDesktop", mobile: "wholesaleMobile" },
	},
	{
		key: "retail",
		short: "Collection",
		eyebrow: "Ready to wear",
		title: ["Elegance Beyond", "the Ordinary."],
		text: "Discover distinctive fabrics, timeless silhouettes and tailoring designed for life's defining moments.",
		tone: "dark",
		primary: { label: "Explore collection", to: "/products", testId: "hero-shop" },
		secondary: { label: "Discover our fabrics", to: "/fabrics", testId: "hero-fabrics" },
		photo: { desktop: "retailDesktop", mobile: "retailMobile" },
	},
	{
		key: "studio",
		short: "Suit Studio",
		eyebrow: "The digital tailoring experience",
		title: ["Make It", "Uniquely Yours."],
		text: "Explore fabrics, refine every detail and create a garment that reflects your individuality.",
		tone: "light",
		primary: { label: "Enter Suit Studio", to: "/suit-studio", testId: "hero-studio" },
		secondary: { label: "Request a wholesale quote", to: "/quote", testId: "hero-studio-quote" },
		photo: {},
	},
];

export const HERO_INTERVAL_MS = 8000;

/** The six cloths offered in the showroom slide, in order; the first is selected on arrival. */
export const SHOWROOM_FABRICS = [
	"navy-twill",
	"charcoal-flannel",
	"mid-grey-sharkskin",
	"slate-windowpane",
	"olive-herringbone",
	"tobacco-glen-check",
];

/** Cloths for the drawn scenes, so the first slides render without waiting for the fabric library. */
export const SCENE_CLOTHS = {
	navy: { name: "Navy Twill", colorHex: "#1F2A44", weave: "Twill" },
	charcoal: { name: "Charcoal Flannel", colorHex: "#3A3B3E", weave: "Flannel" },
	sharkskin: { name: "Mid Grey Sharkskin", colorHex: "#7B7F86", weave: "Sharkskin" },
	herringbone: { name: "Olive Herringbone", colorHex: "#5E6340", weave: "Herringbone" },
	windowpane: { name: "Slate Windowpane", colorHex: "#4A5A70", weave: "Windowpane" },
	glen: { name: "Tobacco Glen Check", colorHex: "#6B4E36", weave: "Glen check" },
	stone: { name: "Stone Hopsack", colorHex: "#A89F8C", weave: "Hopsack" },
	midnight: { name: "Midnight Barathea", colorHex: "#161B2C", weave: "Barathea" },
};

/**
 * The Studio link for a chosen cloth. Only the cloth travels; everything else starts from the Studio's defaults.
 * @param {string | undefined} slug
 */
export const studioLink = (slug) => (slug ? `/suit-studio?fabric=${encodeURIComponent(slug)}` : "/suit-studio");

/** @param {string | undefined} slug */
export const quoteLink = (slug) => (slug ? `/quote?fabric=${encodeURIComponent(slug)}` : "/quote");

/**
 * Picks the showroom cloths from the library: the preferred six when present, topped up with other Studio cloths.
 * @template {{ slug: string }} F
 * @param {F[]} library Studio-suitable fabrics
 * @returns {F[]}
 */
export function pickShowroomFabrics(library) {
	const bySlug = new Map(library.map((f) => [f.slug, f]));
	const chosen = SHOWROOM_FABRICS.map((slug) => bySlug.get(slug)).filter(Boolean);
	for (const f of library) {
		if (chosen.length >= SHOWROOM_FABRICS.length) break;
		if (!chosen.includes(f)) chosen.push(f);
	}
	return /** @type {F[]} */ (chosen);
}
