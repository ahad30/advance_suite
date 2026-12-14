import { LABEL_STYLES, LININGS } from "@/utils/studioConfig";
import { tierFor } from "@/utils/quoteRules";

//* Illustrative only: every amount comes from the demo `studio_pricing` setting, in cents, and is labelled as such in the UI

/**
 * @typedef {object} StudioPricing
 * @property {number} base
 * @property {Record<string, number>} fabricByWeave
 * @property {Record<string, number>} lapel
 * @property {Record<string, number>} breasted
 * @property {Record<string, number>} buttonMaterial
 * @property {Record<string, number>} lining
 * @property {number} monogram
 * @property {{ wovenLabel: number, printedLabel: number, packaging: Record<string, number> }} privateLabel
 */

/** "Bouclé" → "boucle", "Plain linen" → "linen", "Glen check" → "glen check" */
export function weaveKey(weave) {
	const w = (weave ?? "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
	if (w.includes("linen")) return "linen";
	if (w.includes("glen")) return "glen check";
	return w.replace(/\s*\(.*\)$/, "").trim();
}

/**
 * The illustrative unit price of a configuration, itemised.
 * @param {import("@/utils/studioConfig").StudioConfig} config
 * @param {{ weave: string } | undefined} fabric
 * @param {StudioPricing} pricing
 * @param {import("@/utils/studioConfig").PrivateLabel} [label]
 * @returns {{ unit: number, items: { label: string, amount: number }[] }}
 */
export function unitPrice(config, fabric, pricing, label) {
	const items = [{ label: "Two-piece suit", amount: pricing.base }];
	const add = (text, amount) => amount && items.push({ label: text, amount });
	add("Cloth", pricing.fabricByWeave[weaveKey(fabric?.weave)] ?? 0);
	add("Lapel", pricing.lapel[config.lapel] ?? 0);
	add("Double-breasted front", pricing.breasted[config.breasted] ?? 0);
	add("Buttons", pricing.buttonMaterial[config.material] ?? 0);
	const tier = LININGS.find((l) => l.key === config.lining)?.tier ?? "solid";
	add("Lining", pricing.lining[tier] ?? 0);
	if (config.monogram) add("Monogram", pricing.monogram);
	if (label?.enabled) {
		const kind = LABEL_STYLES.find((s) => s.key === label.labelStyle)?.kind;
		add("Private label", kind === "printed" ? pricing.privateLabel.printedLabel : pricing.privateLabel.wovenLabel);
		add("Packaging", pricing.privateLabel.packaging[label.packaging] ?? 0);
	}
	return { unit: items.reduce((sum, i) => sum + i.amount, 0), items };
}

/**
 * A unit price after the demo volume tier for `quantity` pieces.
 * @param {number} unit
 * @param {number} quantity
 * @param {import("@/utils/quoteRules").BulkTier[]} tiers
 */
export function volumePrice(unit, quantity, tiers) {
	const tier = tierFor(quantity, tiers);
	const perPiece = tier ? Math.round((unit * (100 - tier.discountPct)) / 100) : unit;
	return { perPiece, total: perPiece * quantity, discountPct: tier?.discountPct ?? 0 };
}
