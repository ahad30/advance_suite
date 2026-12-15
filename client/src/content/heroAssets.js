/**
 * Photography and imagery slots for the home hero. A slot left null renders its local illustration instead.
 * To supply a slot, put the files in client/public/hero/ under the names docs/hero-assets.md lists, then set the
 * slot here to { kind, alt, focal, credit? }. Nothing else in the code needs to change.
 */

/**
 * @typedef {"photograph" | "licensed" | "ai-generated"} AssetKind
 * photograph: taken for the owner; licensed: stock or agency photography; ai-generated: original generated imagery.
 */

/**
 * @typedef {object} SuppliedAsset
 * @property {AssetKind} kind
 * @property {string} alt Empty for a purely decorative image
 * @property {{ mobile?: string, desktop?: string }} [focal] CSS object-position per layout, e.g. "70% 40%"
 * @property {string} [credit] Photographer or licence line, shown in the caption
 */

/**
 * @typedef {object} SlotSpec
 * @property {string} file Base file name in /hero/, before "-{width}.{format}"
 * @property {number} width Master width in pixels
 * @property {number} height Master height in pixels
 * @property {number[]} widths Exported widths, smallest first
 * @property {"desktop" | "mobile" | "any"} layout Which layout the slot is shown in
 */

export const HERO_ASSET_FORMATS = /** @type {const} */ (["avif", "webp"]);

/** @type {Record<string, SlotSpec>} */
export const HERO_ASSET_SLOTS = {
	wholesaleDesktop: { file: "wholesale-desktop", width: 2880, height: 1620, widths: [1280, 1920, 2880], layout: "desktop" },
	wholesaleMobile: { file: "wholesale-mobile", width: 1080, height: 1350, widths: [750, 1080], layout: "mobile" },
	retailDesktop: { file: "retail-desktop", width: 2880, height: 1620, widths: [1280, 1920, 2880], layout: "desktop" },
	retailMobile: { file: "retail-mobile", width: 1080, height: 1350, widths: [750, 1080], layout: "mobile" },
	craftDetail: { file: "craft-detail", width: 1200, height: 1500, widths: [600, 1200], layout: "any" },
	architecture: { file: "architecture", width: 2880, height: 1620, widths: [1920, 2880], layout: "any" },
};

//? stock photographs under the Unsplash License, standing in until the owner's own campaign images arrive
const unsplash = (name) => `Photo: ${name} / Unsplash`;

/** @type {Record<keyof typeof HERO_ASSET_SLOTS, SuppliedAsset | null>} */
export const HERO_ASSETS = {
	wholesaleDesktop: {
		kind: "licensed",
		alt: "",
		focal: { desktop: "50% 50%" },
		credit: unsplash("Araf Ibne Alam"),
	},
	wholesaleMobile: { kind: "licensed", alt: "", focal: { mobile: "50% 50%" }, credit: unsplash("Araf Ibne Alam") },
	retailDesktop: { kind: "licensed", alt: "", focal: { desktop: "60% 40%" }, credit: unsplash("Ben Rosett") },
	retailMobile: { kind: "licensed", alt: "", focal: { mobile: "50% 40%" }, credit: unsplash("Ben Rosett") },
	craftDetail: {
		kind: "licensed",
		alt: "Close-up of a grey jacket's notch lapel and pocket square",
		credit: unsplash("Hardini Lestari"),
	},
	architecture: null,
};

/**
 * @typedef {SlotSpec & SuppliedAsset & { slot: string, srcSet: (format: string) => string, src: string }} ResolvedAsset
 */

/**
 * A slot's spec merged with what was supplied, or null when the slot is still empty.
 * @param {string} slot
 * @param {Record<string, SuppliedAsset | null>} [supplied] for tests
 * @returns {ResolvedAsset | null}
 */
export function heroAsset(slot, supplied = HERO_ASSETS) {
	return resolveAsset("hero", HERO_ASSET_SLOTS, supplied, slot);
}

/**
 * Any slot table's spec merged with what was supplied, or null. Files live in /{folder}/{file}-{width}.{format}.
 * @param {string} folder
 * @param {Record<string, SlotSpec>} slots
 * @param {Record<string, SuppliedAsset | null>} supplied
 * @param {string} slot
 * @returns {ResolvedAsset | null}
 */
export function resolveAsset(folder, slots, supplied, slot) {
	const spec = slots[slot];
	const given = supplied[slot];
	if (!spec || !given) return null;
	const url = (w, format) => `/${folder}/${spec.file}-${w}.${format}`;
	return {
		...spec,
		...given,
		slot,
		srcSet: (format) => spec.widths.map((w) => `${url(w, format)} ${w}w`).join(", "),
		src: url(spec.widths[spec.widths.length - 1], "webp"),
	};
}

/** The caption shown with a supplied image, so generated or stock imagery is never passed off as the owner's own. */
export const ASSET_CAPTIONS = {
	photograph: "Photograph",
	licensed: "Licensed photography",
	"ai-generated": "AI-generated imagery, not a photograph of real products or premises",
	illustration: "Illustration",
};
