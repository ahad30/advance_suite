import type { FitFeedback } from "@utils/shared/constants";
import type { ProductDef } from "./products";

export interface CollectionDef {
	name: string;
	description: string;
	isFeatured: boolean;
	matches: (p: ProductDef) => boolean;
}

export const COLLECTIONS: CollectionDef[] = [
	{
		name: "The Wedding Edit",
		description:
			"Dinner jackets, three-piece suits and the finishing silks for the groom, the party and the guest who wants to get it right.",
		isFeatured: true,
		matches: (p) => p.tags.some((t) => ["wedding", "black tie"].includes(t)) || p.kind === "waistcoat",
	},
	{
		name: "Summer Linen",
		description: "Linen, hopsack and unlined construction for heat that would wilt an ordinary suit.",
		isFeatured: true,
		matches: (p) => p.tags.includes("summer") || p.tags.includes("linen"),
	},
	{
		name: "The Flannel Season",
		description: "Flannel, tweed and bouclé: heavier cloths with the softness and depth of winter.",
		isFeatured: false,
		matches: (p) => p.tags.includes("winter") || p.tags.includes("tweed"),
	},
	{
		name: "Office Essentials",
		description: "Navy and grey tailoring, white shirts and the trousers that hold a working week together.",
		isFeatured: false,
		matches: (p) => p.tags.includes("office"),
	},
];

export interface CouponDef {
	code: string;
	type: "percent" | "fixed";
	value: number;
	minSubtotal: number;
	startsAt: Date | null;
	endsAt: Date | null;
	usageLimit: number | null;
	usedCount: number;
}

//* One valid, one expired, one used up: the three cases the coupon tests need
export const couponDefs = (now: Date): CouponDef[] => [
	{
		code: "WELCOME10",
		type: "percent",
		value: 10,
		minSubtotal: 0,
		startsAt: null,
		endsAt: null,
		usageLimit: null,
		usedCount: 0,
	},
	{
		code: "SUMMER25",
		type: "fixed",
		value: 2500,
		minSubtotal: 20000,
		startsAt: new Date(Date.UTC(now.getUTCFullYear() - 1, 5, 1)),
		endsAt: new Date(Date.UTC(now.getUTCFullYear() - 1, 8, 30)),
		usageLimit: null,
		usedCount: 0,
	},
	{
		code: "FIRSTFIT",
		type: "percent",
		value: 15,
		minSubtotal: 30000,
		startsAt: null,
		endsAt: null,
		usageLimit: 50,
		usedCount: 50,
	},
];

export const REVIEWER_NAMES = [
	"James O.",
	"Daniel R.",
	"Marcus T.",
	"Arjun P.",
	"Tomás G.",
	"Henry W.",
	"Samuel K.",
	"Oliver B.",
	"Rafael M.",
	"Ethan L.",
	"Kwame A.",
	"Lucas F.",
	"Noah S.",
	"Hiro N.",
	"Ibrahim Y.",
	"Peter D.",
	"Chris V.",
	"Mateo C.",
];

type Rating = 1 | 2 | 3 | 4 | 5;

export const REVIEW_TEXT: Record<Rating, { title: string; body: string }[]> = {
	5: [
		{
			title: "Better than I hoped",
			body: "The cloth feels far more expensive than the price. Shoulders sit cleanly and the sleeve pitch is spot on.",
		},
		{
			title: "My new favourite jacket",
			body: "Wore it to two dinners and a client meeting in one week. Holds its shape and still looks pressed.",
		},
		{
			title: "Excellent tailoring",
			body: "Lapel roll is soft and natural, buttonholes are neat, and the lining is properly finished inside.",
		},
		{
			title: "Worth every penny",
			body: "Arrived beautifully packed. Needed only a small sleeve adjustment, which was free.",
		},
		{
			title: "Compliments all evening",
			body: "Colour is richer in person than in the photos. Comfortable enough to wear all night.",
		},
	],
	4: [
		{
			title: "Great jacket, slightly long",
			body: "Quality is excellent. Body length is a touch long on me at 5'8\", so I had it shortened.",
		},
		{ title: "Very good", body: "Lovely fabric and a clean cut. The chest is a little roomy but it suits the style." },
		{ title: "Solid purchase", body: "Feels well made. I would have liked one more inside pocket, otherwise no complaints." },
		{ title: "Nice drape", body: "Hangs well and moves with you. Took a couple of wears for the collar to settle." },
	],
	3: [
		{
			title: "Good cloth, fit not for me",
			body: "The fabric is lovely but the cut is slimmer than I expected through the waist. Sizing up helped.",
		},
		{ title: "Decent", body: "Looks smart, though the shoulders felt a bit structured for my taste." },
	],
	2: [
		{
			title: "Sleeves too short",
			body: "Nice material but the sleeves were short even after checking the size guide. Returned for a longer size.",
		},
	],
	1: [{ title: "Not the colour I expected", body: "Much darker in person than on my screen. Returns were easy at least." }],
};

export const RATING_WEIGHTS: (readonly [Rating, number])[] = [
	[5, 46],
	[4, 34],
	[3, 12],
	[2, 5],
	[1, 3],
];

export const FIT_FEEDBACK_WEIGHTS: (readonly [FitFeedback, number])[] = [
	["true", 70],
	["small", 15],
	["large", 15],
];

export interface JournalDef {
	title: string;
	excerpt: string;
	tags: string[];
	author: string;
	daysAgo: number;
	coverFabric: string;
	body: string;
}

export const JOURNAL_POSTS: JournalDef[] = [
	{
		title: "Fused, half-canvas, full canvas: what is inside a jacket",
		excerpt: "The layer you never see decides how a jacket drapes, how it ages and how long it lasts.",
		tags: ["Construction"],
		author: "The Advance Suite atelier",
		daysAgo: 6,
		coverFabric: "navy-twill",
		body: `Between the cloth you see and the lining you feel sits the interlining, and it shapes almost everything about how a jacket wears.

## Fused

A fused front has its interlining glued to the cloth with heat. It is quick to make and gives a flat, crisp chest. Over time, and especially after dry cleaning, the glue can let go in small patches, and the front starts to bubble.

## Half-canvas

A half-canvas jacket has a floating layer of wool and horsehair canvas through the chest and lapels, stitched rather than glued. The lapel rolls naturally instead of being pressed flat, and the chest moulds to you with wear. Below the chest, a light fusing keeps costs sensible.

## Full canvas

Full canvas runs the floating canvas the whole length of the front. It is the most work and the most forgiving: the jacket drapes from the shoulder like cloth, not cardboard.

## How to tell

Pinch the cloth just above the top button and pull the layers gently apart. If you can feel a separate, springy layer moving on its own, it is canvas. If the front feels like a single stiff sheet, it is fused. Ask the maker which construction a jacket uses; it is a fair question at any price.`,
	},
	{
		title: "Taking your own measurements for made-to-measure",
		excerpt: "Good numbers come from a few simple habits. Here is how to get them right at home.",
		tags: ["Fit"],
		author: "The Advance Suite atelier",
		daysAgo: 19,
		coverFabric: "grey-prince-of-wales",
		body: `Made-to-measure starts with numbers, and good numbers come from a few simple habits.

## Wear a thin shirt

Measure over the shirt you would wear under the jacket, not over a jumper and not bare-chested. Empty your pockets.

## Keep the tape level

For chest and waist, the tape should run parallel to the floor all the way round. Use a mirror to check the back. A tape that dips at the back adds two or three centimetres you do not have.

## Do not hold your breath

Breathe normally and let the tape sit snug but not tight: you should be able to slide one finger underneath.

## The three most common mistakes

1. **Sleeve length to the wrong point.** Measure from the shoulder seam to the hinge of the wrist, not the base of the thumb.
2. **Measuring the waist where trousers sit.** Jacket waist is taken at the narrowest point, usually around the navel.
3. **Rounding generously.** Give the true number. The pattern adds the ease a jacket needs; adding it twice is how jackets end up too big.`,
	},
	{
		title: "Flannel, explained",
		excerpt: "Why a brushed, matte wool cloth has been the quiet backbone of winter tailoring for a century.",
		tags: ["Fabric"],
		author: "The Advance Suite atelier",
		daysAgo: 34,
		coverFabric: "charcoal-flannel",
		body: `Flannel is a woollen cloth that is milled after weaving: washed, beaten and brushed until the fibres raise into a soft, slightly fuzzy surface.

## Why it works

That raised surface traps air, so flannel is warm without being heavy. It is also matte, which makes grey flannel look calm and expensive rather than shiny.

## Weights

Lighter flannels around 280 grams work for most of the year in a heated office. Heavier cloths above 350 grams drape magnificently but are best saved for real cold.

## How to wear it

Grey flannel trousers go with almost every jacket you own. A charcoal flannel suit is the most versatile winter suit there is: sober enough for business, soft enough for the weekend with a roll-neck.`,
	},
	{
		title: "Black tie without the guesswork",
		excerpt: "Shawl or peak, black or midnight, bow tie or not: a short, confident guide to evening dress.",
		tags: ["Style"],
		author: "The Advance Suite atelier",
		daysAgo: 48,
		coverFabric: "midnight-barathea",
		body: `Black tie has rules, but only a few of them matter.

## The jacket

A single-breasted, one-button jacket with a shawl collar or peak lapels faced in silk satin or grosgrain. Notch lapels belong on business suits.

## Midnight or black

Midnight blue looks blacker than black under artificial light. Either is correct; midnight is the more considered choice.

## Trousers

Matching cloth, a single stripe of the same facing down the outside leg, no belt loops. Side adjusters or braces keep the line clean.

## The details

A white shirt with a turndown collar, a self-tie bow tie, black patent or highly polished shoes. A white pocket square in linen or silk is the only flourish you need.`,
	},
	{
		title: "Caring for a wool jacket between wears",
		excerpt: "Rest, brush, steam. How to keep a good jacket looking new for years with almost no effort.",
		tags: ["Care"],
		author: "The Advance Suite atelier",
		daysAgo: 63,
		coverFabric: "olive-herringbone",
		body: `The best thing you can do for a wool jacket is very little, regularly.

## Rest it

Hang it on a broad, shaped hanger for at least a day between wears. Wool fibres recover their shape as moisture evaporates.

## Brush it

A soft clothes brush, used downwards along the grain, lifts dust before it settles into the weave.

## Steam, don't press

A hand steamer releases creases without flattening the lapel roll. Leave pressing to a tailor.

## Dry clean rarely

Two or three times a season at most. Spot clean small marks with a damp cloth and let them dry naturally.`,
	},
	{
		title: "Linen that holds its shape: choosing summer cloth",
		excerpt: "Linen, hopsack, high-twist wool: what actually keeps you cool, and what simply looks like it should.",
		tags: ["Fabric"],
		author: "The Advance Suite atelier",
		daysAgo: 81,
		coverFabric: "sand-linen",
		body: `A summer jacket has two jobs: let air through, and still look like a jacket by the end of the day.

## Linen

The most breathable natural cloth there is, and the most honest about it: linen creases. Long-staple flax creases into soft folds rather than sharp lines, which is the look you want.

## Hopsack

An open basket weave in wool. Air passes straight through, and the springy yarn recovers from creases overnight. If you need to look crisp at six in the evening, choose hopsack.

## Construction matters as much as cloth

An unlined or quarter-lined jacket with a light canvas is cooler than any cloth in a fully lined, heavily fused jacket. For a hot summer, look for unlined or half-lined construction first and the cloth second.`,
	},
];

export const CATEGORY_COPY: Record<string, string> = {
	Solids: "A single, quiet colour that pairs with everything you already own.",
	"Checks & Plaids": "A pattern that reads as texture across the room and as craft up close.",
	"Textured Weaves": "A cloth with depth you can feel, made to soften and improve with wear.",
	Evening: "Cut for black tie and the long evenings that follow.",
	Suits: "Jacket and trousers from one bolt of cloth, so the colour matches exactly.",
	Trousers: "A clean, tapered leg with a considered rise and a gentle break.",
	Waistcoats: "Built to complete a three-piece or stand on its own with an open collar.",
	Shirts: "A tailored shirt with a collar that sits properly under a jacket.",
	Accessories: "A finishing touch in pure silk, made in small runs.",
};
