//* Original copy for the home page sections. Nothing here states company history, staff, statistics, certifications,
//* lead times or customer stories: those wait for the owner's approved material (AGENTS.md, rules 5 and 6).

/** The two ways in, under one heading. */
export const JOURNEY = {
	title: "Exceptional Tailoring. Endless Possibilities.",
	paths: [
		{
			key: "wholesale",
			eyebrow: "For retailers, boutiques and clothing brands",
			title: "Build a collection under your own name.",
			text: "Choose the garments, the cloth and the size run, add your label and packaging, and receive a quotation you can revise before you commit.",
			points: ["Size and quantity matrix", "Private label and packaging", "Samples before production"],
			primary: { label: "Request a quotation", to: "/quote" },
			secondary: { label: "How wholesale works", to: "/wholesale" },
			slot: "journeyWholesale",
		},
		{
			key: "retail",
			eyebrow: "For the individual",
			title: "Find the suit for your next occasion.",
			text: "Jackets, suits, trousers and accessories, with the cloth, fit and available sizes shown for every piece.",
			points: ["Filter by size, fit and colour", "A size guide for every garment"],
			primary: { label: "Shop ready to wear", to: "/products" },
			secondary: { label: "Explore the fabrics", to: "/fabrics" },
			slot: "journeyRetail",
		},
	],
};

/**
 * The look: real catalogue pieces. `spot` places a hotspot on the drawn look (per cent of the frame); a piece without
 * one is listed only. When a photograph fills the "look" slot, `photoSpots` must be set from that photograph, or the
 * hotspots are hidden and the pieces are listed alone. Set `photoMatchesCatalogue` false if the photographed garments
 * are not these exact pieces: the section then says "styling inspiration" instead of naming them as shown.
 */
export const LOOK = {
	name: "The navy twill look",
	pieces: [
		{ slug: "navy-twill-two-piece-suit", part: "Suit", spot: { x: 41, y: 48 } },
		{ slug: "white-poplin-spread-collar-shirt", part: "Shirt", spot: { x: 52.5, y: 29 } },
		{ slug: "grenadine-silk-tie", part: "Tie", spot: { x: 50, y: 41 } },
		{ slug: "medallion-silk-pocket-square", part: "Pocket square", spot: null },
	],
	/** @type {Record<string, { x: number, y: number }> | null} */
	photoSpots: {
		"navy-twill-two-piece-suit": { x: 70, y: 55 },
		"white-poplin-spread-collar-shirt": { x: 42, y: 12 },
		"grenadine-silk-tie": { x: 47.5, y: 36 },
	},
	photoMatchesCatalogue: false,
};

/** Shop by occasion: each opens an existing collection or category, and is hidden if it has no pieces. */
export const OCCASIONS = [
	{
		key: "business",
		title: "Business & Executive",
		text: "Quiet cloths and clean lines for the working week.",
		source: { type: "collection", slug: "office-essentials" },
		slot: "occasionBusiness",
		cloth: "charcoal",
	},
	{
		key: "wedding",
		title: "Wedding & Celebration",
		text: "For the groom, the party and the guests.",
		source: { type: "collection", slug: "the-wedding-edit" },
		slot: "occasionWedding",
		cloth: "stone",
	},
	{
		key: "evening",
		title: "Black Tie & Evening",
		text: "Dinner jackets, velvet and barathea.",
		source: { type: "category", slug: "evening" },
		slot: "occasionEvening",
		cloth: "midnight",
	},
	{
		key: "everyday",
		title: "Everyday Elegance",
		text: "Tweed, bouclé and hopsack with texture you can see.",
		source: { type: "category", slug: "textured-weaves" },
		slot: "occasionEveryday",
		cloth: "herringbone",
	},
	{
		key: "essentials",
		title: "Modern Essentials",
		text: "Plain cloths that work with everything.",
		source: { type: "category", slug: "solids" },
		slot: "occasionEssentials",
		cloth: "navy",
	},
];

/** From fabric to fashion: an illustrative sequence, not a record of any real workshop. */
export const CRAFT_STAGES = [
	{
		key: "fabric",
		title: "Fabric selection",
		text: "Every garment starts with the cloth: its fibre, weight and weave decide how it drapes, wears and travels.",
		slot: "craftFabric",
	},
	{
		key: "pattern",
		title: "Pattern design",
		text: "The style becomes a set of flat pieces, drafted for the chosen fit and graded across the size run.",
		slot: "craftPattern",
	},
	{
		key: "cutting",
		title: "Cutting",
		text: "Pieces are laid out to follow the grain and match checks and stripes before the cloth is cut.",
		slot: "craftCutting",
	},
	{
		key: "construction",
		title: "Garment construction",
		text: "Canvas, lining and shell are joined so the jacket holds its shape at the chest and moves at the shoulder.",
		slot: "craftConstruction",
	},
	{
		key: "finishing",
		title: "Finishing",
		text: "Buttonholes, buttons, pressing and a final inspection of every seam.",
		slot: "craftFinishing",
	},
	{
		key: "finished",
		title: "The finished garment",
		text: "Labelled, packed and ready, whether it is one suit or a full size run.",
		slot: "craftFinished",
	},
];

export const CRAFT_NOTE =
	"Illustrative concept. These scenes do not show the Advance Suits factory or a verified manufacturing process.";

/**
 * The wholesale journey. `available` stages link to what the prototype already does; the others are marked as
 * upcoming until the owner dashboard (W2) and production tracking (W3) are built.
 */
export const WHOLESALE_JOURNEY = [
	{
		key: "explore",
		title: "Explore garments",
		text: "Browse the catalogue and the fabric library, with composition and weight for every cloth.",
		available: true,
		cta: { label: "Explore wholesale", to: "/wholesale" },
	},
	{
		key: "configure",
		title: "Configure your collection",
		text: "Shape a suit in the Studio or pick garments by size, cloth and colour, with your label and packaging.",
		available: true,
		cta: { label: "Open the Suit Studio", to: "/suit-studio" },
	},
	{
		key: "request",
		title: "Request a quotation",
		text: "Send one request for every garment and size. It is saved as you go, so you can return to it.",
		available: true,
		cta: { label: "Start a quotation", to: "/quote" },
	},
	{
		key: "review",
		title: "Review specifications",
		text: "Each line comes back priced and specified, to revise together before anything is made.",
		available: false,
		upcoming: "Coming with the owner dashboard",
	},
	{
		key: "confirm",
		title: "Confirm your order",
		text: "An accepted quotation becomes an order, with its own status and history.",
		available: false,
		upcoming: "Coming with the owner dashboard",
	},
	{
		key: "follow",
		title: "Follow production",
		text: "Each production stage is recorded with its date, so buyer and maker see the same progress.",
		available: false,
		upcoming: "Coming with production tracking",
	},
];

/** The words that run across the band under the two ways in. */
export const MARQUEE = ["Wholesale", "Private label", "Made to measure", "Suit Studio", "Fabric library", "Ready to wear"];

/** The brand statement, lit word by word as it scrolls through. No claims, only what a label means. */
export const MANIFESTO =
	"Your label is the last thing stitched into a jacket and the first thing your customer reads. Choose the cloth, approve the cut, and put your name where only the wearer looks.";

//? invented names to show label styles; none is a client, and the section says so
export const DEMO_LABELS = [
	{ name: "Northwind & Co.", style: "woven-navy" },
	{ name: "Harbour Row", style: "woven-ivory" },
	{ name: "Maison Ilex", style: "printed-satin" },
	{ name: "Oakhurst", style: "woven-navy" },
	{ name: "Calder Street", style: "printed-satin" },
	{ name: "Fenwick Tailoring", style: "woven-ivory" },
	{ name: "Larkspur", style: "woven-navy" },
	{ name: "Greyfield", style: "woven-ivory" },
	{ name: "Atlas & Thread", style: "printed-satin" },
	{ name: "Holloway", style: "woven-navy" },
];

/** The perfect fit: the Studio's three blocks, with the catalogue's filter value for each. */
export const FIT_GUIDE = [
	{
		key: "slim",
		catalogueFit: "slim",
		label: "Slim",
		text: "Close through the chest and waist, with a narrow sleeve and a tapered leg. Sharp and contemporary.",
	},
	{
		key: "modern",
		catalogueFit: "regular",
		label: "Modern",
		text: "Shaped at the waist with room to move. The cut most people reach for first.",
	},
	{
		key: "classic",
		catalogueFit: "classic",
		label: "Classic",
		text: "Straighter and fuller, with a longer jacket and a roomier leg. Comfortable over a long day.",
	},
];

export const FIT_NOTE =
	"Illustrations of the three blocks, not a virtual fitting. Check each garment's size guide before ordering.";

/** The closing invitation. */
export const FINAL_ENTRANCES = [
	{
		key: "quote",
		label: "Request a wholesale quotation",
		text: "Garments, sizes and quantities in one request.",
		to: "/quote",
	},
	{ key: "private-label", label: "Explore private label", text: "Your label, linings and packaging.", to: "/private-label" },
	{ key: "samples", label: "Request fabric samples", text: "Cloths to see and handle first.", to: "/quote?type=samples" },
	{ key: "retail", label: "Shop the collection", text: "Ready-to-wear tailoring by size.", to: "/products" },
];

/** Factory and campus: a demo of the section the owner's own photographs will fill. Every image here is stock. */
export const FACTORY = {
	eyebrow: "Factory & campus · demo",
	title: "Show buyers where the work happens.",
	text: "A wholesale buyer wants to see the floor before the first order. This section is built for the owner's own factory and campus photographs.",
	note: "Demo imagery: licensed stock photography standing in for the owner's own factory. Not Advance Suite's premises.",
	floor: "factoryFloor",
	moments: [
		{ slot: "factoryHands", label: "At the machine", text: "Seams guided by hand, one panel at a time." },
		{ slot: "factoryLine", label: "On the line", text: "Cut pieces checked and bundled by size." },
		{ slot: "factoryPress", label: "At the station", text: "Each operator on one stage of the garment." },
	],
	campus: {
		slot: "campusAerial",
		inset: "campusRoof",
		eyebrow: "The campus",
		title: "One address for the whole order.",
		text: "Replace these with an aerial of the owner's site, the building, the showroom: the places a buyer would visit.",
	},
};

export const LOOKBOOK_FILTERS = [
	{ key: "all", label: "All" },
	{ key: "business", label: "Business" },
	{ key: "evening", label: "Evening" },
	{ key: "wedding", label: "Wedding" },
	{ key: "everyday", label: "Everyday" },
];

/** The lookbook: suits as they are worn. `feature` tiles take two columns; at desktop width four of them fill the mosaic without gaps. */
export const LOOKBOOK = [
	{ slot: "look03", title: "Navy two-button, out the door", occasion: "business" },
	{ slot: "look01", title: "Black double-breasted", occasion: "evening" },
	{ slot: "look07", title: "Charcoal three-piece", occasion: "business", square: true, feature: true },
	{ slot: "look05", title: "Pale pinstripe, double-breasted", occasion: "wedding", feature: true },
	{ slot: "look02", title: "Dinner suit with cummerbund", occasion: "evening" },
	{ slot: "look04", title: "Grey jacket, black trouser", occasion: "everyday" },
	{ slot: "look10", title: "Grey suit for the groom", occasion: "wedding" },
	{ slot: "look12", title: "Navy check, on time", occasion: "everyday", square: true, feature: true },
	{ slot: "look06", title: "Dark suit, open collar", occasion: "business", feature: true },
	{ slot: "look08", title: "Midnight suit, burgundy tie", occasion: "evening" },
	{ slot: "look09", title: "Navy, buttoned", occasion: "business" },
	{ slot: "look11", title: "Black suit, in black and white", occasion: "evening" },
];
