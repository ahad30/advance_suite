import {
	applyChoice,
	cleanBrand,
	DEFAULT_CONFIG,
	DEFAULT_PRIVATE_LABEL,
	parseStudioParams,
	toStudioParams,
} from "@/utils/studioConfig";

export const SAVED_DESIGNS_KEY = "as-studio-designs";
export const MAX_SAVED_DESIGNS = 12;

/**
 * @typedef {object} SavedDesign
 * @property {string} id
 * @property {string} name
 * @property {import("@/utils/studioConfig").StudioConfig} config
 * @property {import("@/utils/studioConfig").PrivateLabel} privateLabel
 * @property {number} savedAt
 */

/**
 * Re-checks a stored design the same way a shared link is checked, so an edited or old entry cannot load bad values.
 * @param {unknown} raw
 * @returns {SavedDesign | null}
 */
export function reviveDesign(raw) {
	if (!raw || typeof raw !== "object") return null;
	const d = /** @type {Record<string, any>} */ (raw);
	if (typeof d.id !== "string" || typeof d.name !== "string") return null;
	const { config } = parseStudioParams(toStudioParams({ ...DEFAULT_CONFIG, ...(d.config ?? {}) }));
	const label = { ...DEFAULT_PRIVATE_LABEL, ...(d.privateLabel ?? {}) };
	return {
		id: d.id,
		name: d.name.slice(0, 60),
		config: applyChoice(config, { monogram: typeof d.config?.monogram === "string" ? d.config.monogram : "" }),
		privateLabel: { ...label, enabled: label.enabled === true, brand: cleanBrand(label.brand) },
		savedAt: Number(d.savedAt) || 0,
	};
}

/**
 * Adds a design to the front of the list, keeping at most MAX_SAVED_DESIGNS.
 * @param {SavedDesign[]} list
 * @param {SavedDesign} design
 */
export const withDesign = (list, design) => [design, ...list.filter((d) => d.id !== design.id)].slice(0, MAX_SAVED_DESIGNS);
