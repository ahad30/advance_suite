import { resolveAsset } from "./heroAssets";

/**
 * Photography slots for the home page sections below the hero. A slot set to null shows the section's drawn fallback,
 * captioned "Illustration". To supply one, put the files in client/public/home/ under the names docs/homepage-assets.md
 * lists, then set the slot to { kind, alt, focal, credit? } here.
 */

const portrait = (file) => ({ file, width: 1600, height: 2000, widths: [800, 1200, 1600], layout: "any" });
const square = (file) => ({ file, width: 1200, height: 1200, widths: [600, 1200], layout: "any" });

/** @type {Record<string, import("./heroAssets").SlotSpec>} */
export const HOME_ASSET_SLOTS = {
	journeyWholesale: portrait("journey-wholesale"),
	journeyRetail: portrait("journey-retail"),
	look: portrait("look"),
	craftFabric: square("craft-fabric"),
	craftPattern: square("craft-pattern"),
	craftCutting: square("craft-cutting"),
	craftConstruction: square("craft-construction"),
	craftFinishing: square("craft-finishing"),
	craftFinished: square("craft-finished"),
	occasionBusiness: portrait("occasion-business"),
	occasionWedding: portrait("occasion-wedding"),
	occasionEvening: portrait("occasion-evening"),
	occasionEveryday: portrait("occasion-everyday"),
	occasionEssentials: portrait("occasion-essentials"),
	storyFabric: { file: "story-fabric", width: 1800, height: 1200, widths: [900, 1800], layout: "any" },
};

//? stock photographs under the Unsplash License, standing in until the owner's own images arrive
const unsplash = (name) => `Photo: ${name} / Unsplash`;

/** @type {Record<keyof typeof HOME_ASSET_SLOTS, import("./heroAssets").SuppliedAsset | null>} */
export const HOME_ASSETS = {
	journeyWholesale: {
		kind: "licensed",
		alt: "A tailor cutting cloth at his bench behind a jacket on a mannequin",
		credit: unsplash("Andrei Zhaboklitskii"),
	},
	journeyRetail: { kind: "licensed", alt: "A man in a grey check suit standing in a field", credit: unsplash("Grigore Ricky") },
	look: {
		kind: "licensed",
		alt: "A navy check suit worn with a white shirt and a dark patterned tie",
		credit: unsplash("Benjamin R."),
	},
	craftFabric: {
		kind: "licensed",
		alt: "Hands choosing buttons over a book of suiting swatches",
		credit: unsplash("Yasamine June"),
	},
	craftPattern: { kind: "licensed", alt: "Scissors cutting a paper sewing pattern", credit: unsplash("Erwin Bosman") },
	craftCutting: { kind: "licensed", alt: "Shears cutting dark cloth along a tape measure", credit: unsplash("SIL Group") },
	craftConstruction: {
		kind: "licensed",
		alt: "A sewing machine foot stitching dark cloth",
		credit: unsplash("Alexander Andrews"),
	},
	craftFinishing: {
		kind: "licensed",
		alt: "A tape measure, thread and scissors on folded cloth",
		credit: unsplash("pina messina"),
	},
	craftFinished: { kind: "licensed", alt: "A finished grey jacket on a dress form", credit: unsplash("Vladimir Gladkov") },
	occasionBusiness: {
		kind: "licensed",
		alt: "A man in a navy suit and blue shirt in a glass corridor",
		credit: unsplash("Gregory Hayes"),
	},
	occasionWedding: {
		kind: "licensed",
		alt: "A grey three-piece suit with a rose boutonnière",
		credit: unsplash("Nathan Walker"),
	},
	occasionEvening: { kind: "licensed", alt: "A dinner jacket with a black bow tie", credit: unsplash("Alvin Mahmudov") },
	occasionEveryday: {
		kind: "licensed",
		alt: "A grey check jacket on a dress form in a shop",
		credit: unsplash("Logan Weaver"),
	},
	occasionEssentials: {
		kind: "licensed",
		alt: "A rail of jackets and shirts in many colours",
		credit: unsplash("Jinsoo Choi"),
	},
	storyFabric: {
		kind: "licensed",
		alt: "A swatch card of suiting cloths under a glass sphere",
		credit: unsplash("Yasamine June"),
	},
};

/**
 * @param {string} slot
 * @param {Record<string, import("./heroAssets").SuppliedAsset | null>} [supplied] for tests
 */
export const homeAsset = (slot, supplied = HOME_ASSETS) => resolveAsset("home", HOME_ASSET_SLOTS, supplied, slot);
