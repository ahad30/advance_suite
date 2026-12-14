//* Filters and suggestions derived from a cloth's recorded composition, weave and colour; nothing here is stored

/** @typedef {import("@/features/Catalog/catalogApi").Fabric} Fabric */

export const COLOUR_FAMILIES = [
	{ key: "navy", label: "Navy and blue" },
	{ key: "grey", label: "Grey and charcoal" },
	{ key: "black", label: "Black" },
	{ key: "brown", label: "Brown, sand and stone" },
	{ key: "green", label: "Green and olive" },
	{ key: "red", label: "Burgundy and red" },
	{ key: "light", label: "Ivory and white" },
];

export const FIBRES = [
	{ key: "wool", label: "Wool" },
	{ key: "linen", label: "Linen" },
	{ key: "cotton", label: "Cotton" },
	{ key: "silk", label: "Silk" },
	{ key: "alpaca", label: "Alpaca" },
	{ key: "blend", label: "Blends" },
];

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

/** HSL of a #rrggbb colour: hue 0–360, saturation and lightness 0–1. */
export function hsl(hex) {
	const [r, g, b] = rgb(hex);
	const max = Math.max(r, g, b);
	const min = Math.min(r, g, b);
	const l = (max + min) / 2;
	const d = max - min;
	if (d === 0) return { h: 0, s: 0, l };
	const s = d / (1 - Math.abs(2 * l - 1));
	const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
	return { h: (h * 60 + 360) % 360, s, l };
}

/**
 * The colour family a cloth belongs to, from its hex value.
 * @param {string} hex
 */
export function colourFamily(hex) {
	const { h, s, l } = hsl(hex);
	if (l > 0.82) return "light";
	if (l < 0.12) return "black";
	if (s < 0.1) return "grey";
	if (h >= 200 && h < 260) return s < 0.2 && l > 0.35 ? "grey" : "navy";
	if (h >= 60 && h < 170) return "green";
	if (h >= 330 || h < 15) return l < 0.45 ? "red" : "brown";
	if (h >= 15 && h < 60) return "brown";
	return "navy";
}

/**
 * The fibres named in a composition such as "70% wool, 30% alpaca"; more than one fibre also counts as a blend.
 * @param {string} composition
 * @returns {string[]}
 */
export function fibresOf(composition) {
	const text = composition.toLowerCase().replace(/satin facings?.*/, "");
	const found = ["wool", "linen", "cotton", "silk", "alpaca"].filter(
		(f) => text.includes(f) || (f === "wool" && text.includes("lambswool")),
	);
	return found.length > 1 || /elastane|polyester/.test(text) ? [...found, "blend"] : found;
}

const CATEGORY_LABELS = {
	suits: "Suits",
	solids: "Jackets",
	"checks-and-plaids": "Sports jackets",
	"textured-weaves": "Textured jackets",
	evening: "Evening wear",
	trousers: "Trousers",
	waistcoats: "Waistcoats",
	shirts: "Shirts",
	accessories: "Ties and squares",
};

/**
 * Which garments a cloth suits, from its weave and weight, and whether the Suit Studio can show it.
 * @param {Fabric} fabric
 * @returns {{ studio: boolean, categories: { slug: string, label: string }[] }}
 */
export function suitabilityOf(fabric) {
	const weave = fabric.weave.toLowerCase();
	let slugs;
	if (/poplin|oxford/.test(weave)) slugs = ["shirts"];
	else if (/grenadine|silk twill/.test(weave)) slugs = ["accessories"];
	else if (/velvet/.test(weave)) slugs = ["evening"];
	else if (/barathea/.test(weave) || fabric.season === "Evening") slugs = ["evening", "suits"];
	else if (/glen|windowpane|tartan/.test(weave)) slugs = ["checks-and-plaids", "suits", "waistcoats", "trousers"];
	else if (/boucl|herringbone|hopsack/.test(weave)) slugs = ["textured-weaves", "suits", "waistcoats"];
	else slugs = ["suits", "solids", "trousers", "waistcoats"];
	const studio = !slugs.includes("shirts") && !slugs.includes("accessories") && fabric.weightGsm >= 200;
	return { studio, categories: slugs.map((slug) => ({ slug, label: CATEGORY_LABELS[slug] })) };
}

export const FAVOURITE_FABRICS_KEY = "as-fabric-favourites";
export const MAX_COMPARE = 3;

/**
 * Reads the library filters from the URL, dropping any value that is not a known option.
 * @param {URLSearchParams} params
 * @param {string[]} seasons
 */
export function readFabricFilters(params, seasons) {
	const pick = (name, keys) => {
		const v = params.get(name);
		return v && keys.includes(v) ? v : null;
	};
	return {
		season: pick("season", seasons),
		colour: pick(
			"colour",
			COLOUR_FAMILIES.map((c) => c.key),
		),
		fibre: pick(
			"fibre",
			FIBRES.map((f) => f.key),
		),
		saved: params.get("saved") === "1",
	};
}

/**
 * The cloths that pass every active filter.
 * @param {Fabric[]} fabrics
 * @param {ReturnType<typeof readFabricFilters>} filters
 * @param {string[]} favourites
 */
export const filterFabrics = (fabrics, filters, favourites) =>
	fabrics.filter(
		(f) =>
			(!filters.season || f.season === filters.season) &&
			(!filters.colour || colourFamily(f.colorHex) === filters.colour) &&
			(!filters.fibre || fibresOf(f.composition).includes(filters.fibre)) &&
			(!filters.saved || favourites.includes(f.slug)),
	);
