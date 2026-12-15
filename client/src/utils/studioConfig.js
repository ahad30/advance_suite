//* The Suit Studio's options, defaults and the shareable-link format. Every value read from a link is checked here.

export const LAPELS = [
	{ key: "notch", label: "Notch", note: "The everyday business lapel" },
	{ key: "peak", label: "Peak", note: "Sharper, more formal" },
	{ key: "shawl", label: "Shawl", note: "A rounded evening lapel" },
];

export const BREASTED = [
	{ key: "single", label: "Single-breasted" },
	{ key: "double", label: "Double-breasted" },
];

export const BUTTON_COUNTS = { single: [1, 2, 3], double: [4, 6] };

export const BUTTON_MATERIALS = [
	{ key: "horn", label: "Dark horn", colours: ["#3B2A20", "#1C130E"] },
	{ key: "corozo", label: "Corozo nut", colours: ["#B79A74", "#7A6046"] },
	{ key: "brass", label: "Brass", colours: ["#E2C27A", "#8C6B2E"] },
	{ key: "mother-of-pearl", label: "Mother-of-pearl", colours: ["#F7F3EC", "#C9C2B6"] },
];

export const LININGS = [
	{ key: "navy", label: "Navy", tier: "solid", hex: "#22304F" },
	{ key: "charcoal", label: "Charcoal", tier: "solid", hex: "#3C3D41" },
	{ key: "ivory", label: "Ivory", tier: "solid", hex: "#E8DFCC" },
	{ key: "burgundy", label: "Burgundy", tier: "contrast", hex: "#6E1F2E" },
	{ key: "gold", label: "Antique gold", tier: "contrast", hex: "#A8844E" },
	{ key: "paisley-burgundy", label: "Burgundy paisley", tier: "paisley", hex: "#5A1824", accent: "#C9A866" },
	{ key: "paisley-navy", label: "Navy paisley", tier: "paisley", hex: "#1A2340", accent: "#B79257" },
];

export const FITS = [
	{ key: "slim", label: "Slim", note: "Close through the waist, narrow leg" },
	{ key: "modern", label: "Modern", note: "Shaped, with room to move" },
	{ key: "classic", label: "Classic", note: "Straighter, fuller cut" },
];

export const POCKETS = [
	{ key: "flap", label: "Flap" },
	{ key: "jetted", label: "Jetted" },
	{ key: "patch", label: "Patch" },
];

export const VIEWS = [
	{ key: "front", label: "Front" },
	{ key: "inside", label: "Inside" },
];

export const LABEL_STYLES = [
	{ key: "woven-navy", label: "Woven, ivory on navy", kind: "woven", background: "#1F2A44", ink: "#EFE6D2" },
	{ key: "woven-ivory", label: "Woven, navy on ivory", kind: "woven", background: "#EFE6D2", ink: "#1F2A44" },
	{ key: "printed-satin", label: "Printed satin, black", kind: "printed", background: "#F6F2EA", ink: "#141414" },
];

export const LABEL_PLACEMENTS = [
	{ key: "neck", label: "Centre back, under the collar" },
	{ key: "inner-pocket", label: "Above the inside pocket" },
	{ key: "facing", label: "On the left facing" },
];

export const PACKAGING = [
	{ key: "garment-bag", label: "Branded garment bag" },
	{ key: "gift-box", label: "Presentation box" },
	{ key: "tissue-wrap", label: "Tissue wrap and sticker" },
];

export const DEFAULT_FABRIC = "navy-twill";

/** @typedef {{ fabric: string, lapel: string, breasted: string, buttons: number, material: string, lining: string, fit: string, pockets: string, view: string, monogram: string }} StudioConfig */
/** @typedef {{ enabled: boolean, brand: string, labelStyle: string, placement: string, packaging: string }} PrivateLabel */

/** @type {StudioConfig} */
export const DEFAULT_CONFIG = {
	fabric: DEFAULT_FABRIC,
	lapel: "notch",
	breasted: "single",
	buttons: 2,
	material: "horn",
	lining: "navy",
	fit: "modern",
	pockets: "flap",
	view: "front",
	monogram: "",
};

/** @type {PrivateLabel} */
export const DEFAULT_PRIVATE_LABEL = {
	enabled: false,
	brand: "",
	labelStyle: "woven-navy",
	placement: "neck",
	packaging: "garment-bag",
};

const keys = (list) => list.map((o) => o.key);
const FABRIC_SLUG = /^[a-z0-9][a-z0-9-]{0,79}$/;
const MONOGRAM = /^[A-Z]{0,3}$/;

/** @param {string} value Initials only: up to three letters, upper case */
export const cleanMonogram = (value) =>
	(value ?? "")
		.toUpperCase()
		.replace(/[^A-Z]/g, "")
		.slice(0, 3);

/** @param {string} value A brand name for the label preview: letters, digits, spaces and & . ' - only */
export const cleanBrand = (value) =>
	(value ?? "")
		.replace(/[^\p{L}\p{N} &.'-]/gu, "")
		.replace(/\s{2,}/g, " ")
		.slice(0, 24);

/**
 * Reads a configuration from a shared link. Anything missing takes the default; anything present but not allowed
 * is dropped and reported in `invalid`, so the page can say the link was partly reset.
 * @param {URLSearchParams} params
 * @returns {{ config: StudioConfig, invalid: string[] }}
 */
export function parseStudioParams(params) {
	/** @type {StudioConfig} */
	const config = { ...DEFAULT_CONFIG };
	const invalid = [];
	const pick = (name, allowed) => {
		const raw = params.get(name);
		if (raw === null) return;
		if (allowed.includes(raw)) config[name] = raw;
		else invalid.push(name);
	};
	const fabric = params.get("fabric");
	if (fabric !== null) {
		if (FABRIC_SLUG.test(fabric)) config.fabric = fabric;
		else invalid.push("fabric");
	}
	pick("lapel", keys(LAPELS));
	pick("breasted", keys(BREASTED));
	pick("material", keys(BUTTON_MATERIALS));
	pick("lining", keys(LININGS));
	pick("fit", keys(FITS));
	pick("pockets", keys(POCKETS));
	pick("view", keys(VIEWS));
	const allowedCounts = BUTTON_COUNTS[config.breasted];
	const rawButtons = params.get("buttons");
	if (rawButtons === null) config.buttons = allowedCounts.includes(config.buttons) ? config.buttons : allowedCounts[0];
	else if (/^\d$/.test(rawButtons) && allowedCounts.includes(Number(rawButtons))) config.buttons = Number(rawButtons);
	else {
		invalid.push("buttons");
		config.buttons = config.breasted === "double" ? 6 : 2;
	}
	return { config, invalid };
}

/**
 * The shareable link's query: style choices only. Monogram, brand names and quantities never go into a URL.
 * @param {StudioConfig} config
 */
export function toStudioParams(config) {
	const p = new URLSearchParams();
	for (const name of ["fabric", "lapel", "breasted", "buttons", "material", "lining", "fit", "pockets", "view"]) {
		p.set(name, String(config[name]));
	}
	return p;
}

/**
 * Keeps a configuration valid after one choice changes, e.g. switching to double-breasted resets the button count.
 * @param {StudioConfig} config
 * @param {Partial<StudioConfig>} patch
 * @returns {StudioConfig}
 */
export function applyChoice(config, patch) {
	const next = { ...config, ...patch };
	if (!BUTTON_COUNTS[next.breasted].includes(next.buttons)) next.buttons = next.breasted === "double" ? 6 : 2;
	if (!MONOGRAM.test(next.monogram)) next.monogram = cleanMonogram(next.monogram);
	return next;
}

const labelOf = (list, key) => list.find((o) => o.key === key)?.label ?? key;

/**
 * One-line description used as the quote line's style.
 * @param {StudioConfig} c
 */
export const styleText = (c) =>
	[
		"Two-piece suit",
		`${c.breasted === "double" ? `double-breasted ${c.buttons}×${c.buttons / 2}` : `single-breasted ${c.buttons}-button`}`,
		`${labelOf(LAPELS, c.lapel).toLowerCase()} lapel`,
		`${labelOf(FITS, c.fit).toLowerCase()} fit`,
		`${labelOf(POCKETS, c.pockets).toLowerCase()} pockets`,
	].join(", ");

/**
 * The configuration summary, as label/value rows.
 * @param {StudioConfig} c
 * @param {{ name: string } | undefined} fabric
 * @param {PrivateLabel} [label]
 */
export function summaryRows(c, fabric, label) {
	const rows = [
		{ key: "fabric", label: "Cloth", value: fabric?.name ?? c.fabric },
		{ key: "lapel", label: "Lapel", value: labelOf(LAPELS, c.lapel) },
		{ key: "breasted", label: "Front", value: `${labelOf(BREASTED, c.breasted)}, ${c.buttons} buttons` },
		{ key: "material", label: "Buttons", value: labelOf(BUTTON_MATERIALS, c.material) },
		{ key: "lining", label: "Lining", value: labelOf(LININGS, c.lining) },
		{ key: "fit", label: "Fit", value: labelOf(FITS, c.fit) },
		{ key: "pockets", label: "Pockets", value: labelOf(POCKETS, c.pockets) },
		{ key: "monogram", label: "Monogram", value: c.monogram || "None" },
	];
	if (label?.enabled) {
		rows.push(
			{ key: "brand", label: "Private label", value: label.brand || "Brand name to follow" },
			{
				key: "labelStyle",
				label: "Label",
				value: `${labelOf(LABEL_STYLES, label.labelStyle)}, ${labelOf(LABEL_PLACEMENTS, label.placement).toLowerCase()}`,
			},
			{ key: "packaging", label: "Packaging", value: labelOf(PACKAGING, label.packaging) },
		);
	}
	return rows;
}

/**
 * The quote line for a Studio design, as the Suit Studio and the home page's atelier both send it.
 * @param {StudioConfig} config
 * @param {{ name: string, swatchImage?: string | null } | undefined} fabric
 * @param {Record<string, number>} sizes
 * @param {PrivateLabel} [label]
 */
export const studioQuoteLine = (config, fabric, sizes, label) => ({
	categorySlug: "suits",
	fabricSlug: config.fabric,
	fabricName: fabric?.name,
	swatchImage: fabric?.swatchImage ?? undefined,
	style: styleText(config),
	sizes,
	customisation: { studio: config, privateLabel: label?.enabled ? label : null },
	source: "studio",
});

export { labelOf };
