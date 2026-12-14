import { DEFAULT_CONFIG, styleText } from "@/utils/studioConfig";

//* Every name, address and order in the guided scenario is fictional; the .example domain is reserved and never delivers mail

/** Modules that work in this prototype today. */
export const LIVE_MODULES = [
	{
		key: "studio",
		title: "Interactive Suit Studio",
		text: "Cloth, lapel, front, buttons, lining, fit and monogram on a live illustration, with illustrative pricing and shareable links.",
		to: "/suit-studio",
	},
	{
		key: "fabrics",
		title: "Digital Fabric Explorer",
		text: "Filter by colour, fibre and season, zoom into the weave, keep favourites, compare three cloths and ask for samples.",
		to: "/fabrics",
	},
	{
		key: "private-label",
		title: "Private Label Experience",
		text: "A brand label inside the jacket and a packaging concept, carried into the quote with the design.",
		to: "/suit-studio#private-label",
	},
	{
		key: "quote",
		title: "Wholesale Order Builder",
		text: "Garments, sizes, label, samples, files and company in seven steps, saved as you go and stored with a reference.",
		to: "/quote",
	},
	{
		key: "storefront",
		title: "Premium Retail Storefront",
		text: "The ready-to-wear catalogue: collections, filters, product pages and size guides.",
		to: "/collections/the-wedding-edit",
	},
];

/** Planned modules: described, not linked, because none of them exists yet. */
export const NEXT_PHASE = [
	{
		key: "dashboard",
		title: "Owner Dashboard",
		text: "Incoming requests with status, follow-up dates and notes; quotations raised from a request.",
	},
	{
		key: "portal",
		title: "Customer Portal",
		text: "Buyers sign in to see their requests, quotations, approved samples and order history.",
	},
	{
		key: "tracker",
		title: "Manufacturing Tracker",
		text: "Each confirmed order moves through cutting, sewing, finishing and dispatch, with dates the buyer can see.",
	},
];

export const SCENARIO_STEPS = [
	"A fictional New York menswear retailer needs 100 suits under its own label for the autumn season.",
	"The design is set in the Suit Studio: mid-grey sharkskin, notch lapel, two buttons, burgundy lining.",
	"Their brand label sits on the inside pocket; suits ship in branded garment bags.",
	"100 pieces are spread over seven regular sizes, 36R to 48R, meeting the demonstration minimums.",
	"You review every step, change anything, and send it. The request is stored in the local database with a new reference.",
];

export const SCENARIO_SIZES = { "36R": 14, "38R": 14, "40R": 15, "42R": 15, "44R": 14, "46R": 14, "48R": 14 };

const SCENARIO_DESIGN = { ...DEFAULT_CONFIG, fabric: "mid-grey-sharkskin", lining: "burgundy", material: "horn" };
const SCENARIO_LABEL = {
	enabled: true,
	brand: "HUDSON & PINE",
	labelStyle: "woven-navy",
	placement: "inner-pocket",
	packaging: "garment-bag",
};

/**
 * The seed for a fresh guided-demo request; called each time so the deadline stays in the future.
 * @param {number} reviewStep index of the review step
 * @returns {Partial<import("@/features/Wholesale/quoteSlice").QuoteDraft>}
 */
export function scenarioDraft(reviewStep) {
	const deadline = new Date(Date.now() + 75 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
	return {
		isDemo: true,
		requestType: "quote",
		step: reviewStep,
		lines: [
			{
				id: `demo-${Date.now().toString(36)}`,
				categorySlug: "suits",
				fabricSlug: SCENARIO_DESIGN.fabric,
				fabricName: "Mid Grey Sharkskin",
				style: styleText(SCENARIO_DESIGN),
				sizes: { ...SCENARIO_SIZES },
				customisation: { studio: SCENARIO_DESIGN, privateLabel: SCENARIO_LABEL },
				source: "studio",
			},
		],
		samples: ["mid-grey-sharkskin"],
		company: {
			company: "Hudson & Pine Outfitters (fictional)",
			contactName: "Jordan Avery (fictional)",
			email: "buying@hudson-pine.example",
			phone: "",
			businessType: "retailer",
			country: "United States",
			city: "New York",
			website: "https://hudson-pine.example",
		},
		options: {
			privateLabel: true,
			customPackaging: true,
			samplesFirst: true,
			deadline,
			currency: "USD",
			notes: "Guided demonstration request. Fictional retailer; no real order.",
		},
		attachments: [],
	};
}
