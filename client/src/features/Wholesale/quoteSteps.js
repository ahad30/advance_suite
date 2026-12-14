import { checkCompany, checkLine, lineTotal } from "@/utils/quoteRules";

/** @typedef {{ key: string, label: string, short: string }} QuoteStep */

/** @type {QuoteStep[]} */
export const QUOTE_STEPS = [
	{ key: "garments", label: "Garments", short: "Garments" },
	{ key: "fabric", label: "Fabric and style", short: "Fabric" },
	{ key: "sizes", label: "Sizes and quantities", short: "Sizes" },
	{ key: "label", label: "Label and packaging", short: "Label" },
	{ key: "files", label: "Samples and files", short: "Files" },
	{ key: "company", label: "Company and delivery", short: "Company" },
	{ key: "review", label: "Review and send", short: "Review" },
];

/** A sample-only request skips garments, sizes and minimums. @type {QuoteStep[]} */
export const SAMPLE_STEPS = [
	{ key: "samples", label: "Cloths to sample", short: "Cloths" },
	{ key: "company", label: "Company and delivery", short: "Company" },
	{ key: "review", label: "Review and send", short: "Review" },
];

/** @param {"quote" | "samples"} requestType */
export const stepsFor = (requestType) => (requestType === "samples" ? SAMPLE_STEPS : QUOTE_STEPS);

/**
 * The step index a `?step=` value names, or null when it names none of this request's steps.
 * @param {string | null} value
 * @param {"quote" | "samples"} requestType
 */
export function stepFromParam(value, requestType) {
	if (!value) return null;
	const i = stepsFor(requestType).findIndex((s) => s.key === value);
	return i === -1 ? null : i;
}

const UTM_KEYS = /** @type {const} */ (["utm_source", "utm_medium", "utm_campaign"]);

/**
 * Campaign tags from the landing URL, trimmed and length-limited; anything else in the URL is ignored.
 * @param {URLSearchParams} params
 */
export function readUtm(params) {
	/** @type {Record<string, string>} */
	const utm = {};
	for (const key of UTM_KEYS) {
		const v = (params.get(key) ?? "").trim().slice(0, 120);
		if (/^[\w .-]+$/.test(v)) utm[key] = v;
	}
	return utm;
}

/**
 * The problems that stop a request being sent, keyed by the step that fixes them.
 * @param {import("./quoteSlice").QuoteDraft} draft
 * @param {import("@/utils/quoteRules").WholesaleRules} rules
 * @returns {Record<string, string[]>}
 */
export function draftProblems(draft, rules) {
	/** @type {Record<string, string[]>} */
	const problems = {};
	const add = (step, message) => (problems[step] ??= []).push(message);
	if (draft.requestType === "samples") {
		if (!draft.samples.length) add("samples", "Choose at least one cloth to sample");
		if (draft.samples.length > rules.maxSampleFabrics)
			add("samples", `Up to ${rules.maxSampleFabrics} cloths can be sampled`);
	} else {
		if (!draft.lines.length) add("garments", "Add at least one garment");
		if (draft.lines.length > rules.maxLines) add("garments", `Up to ${rules.maxLines} garment lines per request`);
		draft.lines.forEach((line, i) => {
			const { lineError, sizeErrors } = checkLine(line, rules);
			const name = lineName(line, i);
			if (lineError) add("sizes", `${name}: ${lineError.toLowerCase()}`);
			if (Object.keys(sizeErrors).length)
				add("sizes", `${name}: at least ${rules.minPiecesPerSize} pieces in each size ordered`);
		});
		if (draft.samples.length > rules.maxSampleFabrics) add("files", `Up to ${rules.maxSampleFabrics} cloths can be sampled`);
	}
	const company = checkCompany(draft.company);
	if (Object.keys(company).length) add("company", "Complete the company details");
	if (draft.options.deadline && draft.options.deadline < new Date().toISOString().slice(0, 10))
		add("company", "Choose a date in the future");
	return problems;
}

/**
 * A short readable name for a garment line.
 * @param {import("./quoteSlice").QuoteLine} line
 * @param {number} index
 */
export const lineName = (line, index) =>
	line.productName ?? (line.source === "studio" ? "Suit Studio design" : `Line ${index + 1}`);

/** @param {import("./quoteSlice").QuoteDraft} draft */
export const draftPieces = (draft) =>
	draft.requestType === "samples" ? 0 : draft.lines.reduce((sum, l) => sum + lineTotal(l.sizes), 0);

const text = (v) => {
	const t = (v ?? "").trim();
	return t === "" ? undefined : t;
};

/**
 * The body POST /api/wholesale/inquiries expects.
 * @param {import("./quoteSlice").QuoteDraft} draft
 * @param {string} landingPath
 */
export function toInquiryBody(draft, landingPath) {
	const samplesOnly = draft.requestType === "samples";
	const utm = draft.options.utm ?? {};
	return {
		idempotencyKey: draft.idempotencyKey,
		requestType: draft.requestType,
		company: draft.company.company.trim(),
		contactName: draft.company.contactName.trim(),
		email: draft.company.email.trim(),
		phone: text(draft.company.phone),
		businessType: draft.company.businessType || undefined,
		country: text(draft.company.country),
		city: text(draft.company.city),
		website: text(draft.company.website),
		currency: draft.options.currency || "USD",
		deadline: text(draft.options.deadline),
		privateLabel: !samplesOnly && draft.options.privateLabel,
		customPackaging: !samplesOnly && draft.options.customPackaging,
		samplesFirst: !samplesOnly && draft.options.samplesFirst,
		notes: text(draft.options.notes),
		lines: samplesOnly
			? []
			: draft.lines.map((l) => ({
					categorySlug: l.categorySlug,
					productSlug: l.productSlug,
					fabricSlug: l.fabricSlug,
					colour: text(l.colour),
					style: text(l.style),
					sizes: Object.fromEntries(Object.entries(l.sizes ?? {}).filter(([, q]) => q > 0)),
					customisation: l.customisation ?? undefined,
					notes: text(l.notes),
				})),
		samples: draft.samples,
		attachmentIds: samplesOnly ? [] : draft.attachments.map((a) => a.id),
		utmSource: utm.utm_source,
		utmMedium: utm.utm_medium,
		utmCampaign: utm.utm_campaign,
		landingPath: landingPath.slice(0, 255),
		isDemo: draft.isDemo,
	};
}

const COMPANY_FIELDS = new Set([
	"company",
	"contactName",
	"email",
	"phone",
	"businessType",
	"country",
	"city",
	"website",
	"deadline",
	"currency",
]);

/**
 * Which step a server field error belongs to, so the builder can send the visitor there.
 * @param {string} field e.g. `email`, `lines.0.sizes.38R`, `samples`
 * @param {"quote" | "samples"} requestType
 */
export function stepForField(field, requestType) {
	const root = field.split(".")[0];
	if (COMPANY_FIELDS.has(root)) return "company";
	if (root === "samples") return requestType === "samples" ? "samples" : "files";
	if (root === "attachmentIds") return "files";
	if (root === "lines") return field.includes(".sizes") ? "sizes" : "garments";
	return "review";
}
