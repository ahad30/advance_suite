import { SIZE_GROUPS } from "@/utils/constants";

//* General menswear size conventions (body measurements in inches), not a fit promise for any garment.

const JACKET_LENGTHS = { S: "Under 5′8″", R: "5′8″ to 6′0″", L: "Over 6′0″" };

/**
 * @typedef {object} SizeGuide
 * @property {string} title
 * @property {string} howToMeasure
 * @property {string[]} columns
 * @property {string[][]} rows
 */

/** @type {Record<string, (sizes: string[]) => SizeGuide>} */
const GUIDES = {
	jacket: (sizes) => ({
		title: "Jacket sizes",
		howToMeasure:
			"Chest: measure around the fullest part of the chest, under the arms, with the tape level. Length: S, R or L follows your height.",
		columns: ["Size", "Chest (in)", "Height"],
		rows: sizes.map((s) => [s, s.slice(0, -1), JACKET_LENGTHS[s.slice(-1)]]),
	}),
	trouser: (sizes) => ({
		title: "Trouser sizes",
		howToMeasure: "Waist: measure around your natural waistline, keeping one finger between the tape and your body.",
		columns: ["Size", "Waist (in)"],
		rows: sizes.map((s) => [s, s]),
	}),
	shirt: (sizes) => ({
		title: "Shirt sizes",
		howToMeasure: "Collar: measure around the base of the neck where the collar sits, and add half an inch.",
		columns: ["Size", "Collar (in)"],
		rows: sizes.map((s) => [s, s]),
	}),
};

/**
 * The size guide that fits a product, from the sizes it is offered in; null for one-size pieces.
 * @param {string[]} productSizes
 * @returns {SizeGuide | null}
 */
export function sizeGuideFor(productSizes) {
	const group = Object.keys(GUIDES).find((g) => productSizes.some((s) => SIZE_GROUPS[g].includes(s)));
	if (!group) return null;
	const sizes = SIZE_GROUPS[group].filter((s) => productSizes.includes(s));
	return GUIDES[group](sizes);
}
