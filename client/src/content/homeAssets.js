import { resolveAsset } from "./heroAssets";

/**
 * Photography slots for the home page sections below the hero. A slot set to null shows the section's drawn fallback,
 * captioned "Illustration". To supply one, put the files in client/public/home/ under the names docs/homepage-assets.md
 * lists, then set the slot to { kind, alt, focal, credit? } here.
 */

const portrait = (file) => ({ file, width: 1600, height: 2000, widths: [800, 1200, 1600], layout: "any" });
const square = (file) => ({ file, width: 1200, height: 1200, widths: [600, 1200], layout: "any" });
const wide = (file) => ({ file, width: 1920, height: 1080, widths: [1280, 1920], layout: "any" });
const frame = (file) => ({ file, width: 1000, height: 1250, widths: [600, 1000], layout: "any" });
const lookTall = (file) => ({ file, width: 1000, height: 1500, widths: [600, 1000], layout: "any" });
const lookSquare = (file) => ({ file, width: 1000, height: 1000, widths: [600, 1000], layout: "any" });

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
	lifestyleCloth: { file: "lifestyle-cloth", width: 1000, height: 1250, widths: [600, 1000], layout: "any" },
	lifestyleWorn: { file: "lifestyle-worn", width: 1000, height: 1250, widths: [600, 1000], layout: "any" },
	factoryFloor: wide("factory-floor"),
	factoryHands: frame("factory-hands"),
	factoryLine: frame("factory-line"),
	factoryPress: frame("factory-press"),
	campusAerial: wide("campus-aerial"),
	campusRoof: { file: "campus-roof", width: 1200, height: 800, widths: [800, 1200], layout: "any" },
	look01: lookTall("look-01"),
	look02: lookTall("look-02"),
	look03: lookTall("look-03"),
	look04: lookTall("look-04"),
	look05: lookTall("look-05"),
	look06: lookTall("look-06"),
	look07: lookSquare("look-07"),
	look08: lookTall("look-08"),
	look09: lookTall("look-09"),
	look10: lookTall("look-10"),
	look11: lookTall("look-11"),
	look12: lookSquare("look-12"),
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
	//? both from one photograph, so the close-up is the same cloth the suit is made of
	lifestyleCloth: {
		kind: "licensed",
		alt: "Close-up of a blue windowpane check jacket: twill weave, lapel and white pocket square",
		credit: unsplash("Benjamin R."),
	},
	lifestyleWorn: {
		kind: "licensed",
		alt: "A blue windowpane check three-piece suit worn with a white shirt and a striped tie",
		credit: unsplash("Benjamin R."),
	},
	//? demo stand-ins for the owner's own factory and campus photographs; the section captions them as such
	factoryFloor: {
		kind: "licensed",
		alt: "Rows of sewing tables in a large garment workroom, workers at their machines",
		credit: unsplash("EqualStock"),
	},
	factoryHands: {
		kind: "licensed",
		alt: "Hands guiding dark cloth under an industrial sewing machine",
		credit: unsplash("Luba Glazunova"),
	},
	factoryLine: {
		kind: "licensed",
		alt: "Workers laying out and checking cut pieces along a long table",
		credit: unsplash("EqualStock"),
	},
	factoryPress: {
		kind: "licensed",
		alt: "A worker at a sewing station in a bright garment workroom",
		credit: unsplash("EqualStock"),
	},
	campusAerial: {
		kind: "licensed",
		alt: "Aerial view of an industrial park: long low buildings, roads and hills beyond",
		credit: unsplash("jason hu"),
	},
	campusRoof: {
		kind: "licensed",
		alt: "A white industrial building with a ribbed metal roof against a clear sky",
		credit: unsplash("David Minich"),
	},
	look01: { kind: "licensed", alt: "A black double-breasted suit, hands clasped at the waist", credit: unsplash("Bien'arts") },
	look02: {
		kind: "licensed",
		alt: "A black dinner suit with a cummerbund and a wristwatch",
		credit: unsplash("Ghavam Cheraghali"),
	},
	look03: {
		kind: "licensed",
		alt: "A man in a navy suit and brown shoes walking past a glass building",
		credit: unsplash("Mohamad Khosravi"),
	},
	look04: {
		kind: "licensed",
		alt: "A man in a grey jacket, black trousers and sunglasses on stone stairs",
		credit: unsplash("Mohamad Khosravi"),
	},
	look05: {
		kind: "licensed",
		alt: "A man in a pale pinstripe double-breasted suit in a garden",
		credit: unsplash("Janko Ferlič"),
	},
	look06: {
		kind: "licensed",
		alt: "A man in a dark suit and open-collared shirt in an office at dusk",
		credit: unsplash("Sophie Paterson"),
	},
	look07: {
		kind: "licensed",
		alt: "A grey-haired man in a charcoal three-piece suit and grey tie",
		credit: unsplash("Christian Buehner"),
	},
	look08: {
		kind: "licensed",
		alt: "A man in a dark suit and burgundy tie, arms folded, in low light",
		credit: unsplash("Ali Morshedlou"),
	},
	look09: {
		kind: "licensed",
		alt: "Hands buttoning a navy suit jacket over a white shirt",
		credit: unsplash("Ruthson Zimmerman"),
	},
	look10: {
		kind: "licensed",
		alt: "A groom in a grey suit with a yellow boutonnière in a garden",
		credit: unsplash("Kevin Lanceplaine"),
	},
	look11: {
		kind: "licensed",
		alt: "A man adjusting the jacket of a black suit, in black and white",
		credit: unsplash("Pablo Lancaster Jones"),
	},
	look12: { kind: "licensed", alt: "A man in a navy check suit checking his watch", credit: unsplash("Benjamin R.") },
};

/**
 * @param {string} slot
 * @param {Record<string, import("./heroAssets").SuppliedAsset | null>} [supplied] for tests
 */
export const homeAsset = (slot, supplied = HOME_ASSETS) => resolveAsset("home", HOME_ASSET_SLOTS, supplied, slot);
