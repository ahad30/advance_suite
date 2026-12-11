//* Invented mills and cloths: none of these names refer to a real supplier.

export type Weave =
	| "twill"
	| "flannel"
	| "sharkskin"
	| "herringbone"
	| "glen-check"
	| "windowpane"
	| "tartan"
	| "linen"
	| "hopsack"
	| "boucle"
	| "barathea"
	| "velvet"
	| "poplin"
	| "oxford"
	| "grenadine"
	| "silk-twill";

export interface FabricDef {
	slug: string;
	name: string;
	mill: string;
	origin: string;
	composition: string;
	weightGsm: number;
	weave: Weave;
	weaveLabel: string;
	season: string;
	color: string;
	colorHex: string;
	accentHex?: string;
	description: string;
	careNotes: string;
}

const WOOL_CARE =
	"Dry clean sparingly, no more than twice a season. Brush after wear and rest on a shaped hanger for a day between wears.";
const LINEN_CARE = "Dry clean or hand wash cool. Creases are part of linen's character; steam rather than press flat.";
const SILK_CARE = "Spot clean only. Roll ties rather than folding them, and hang pocket squares away from direct sun.";
const COTTON_CARE = "Machine wash at 40°C, inside out. Iron while slightly damp; collar first, then cuffs.";

export const FABRICS: FabricDef[] = [
	{
		slug: "navy-twill",
		name: "Navy Twill",
		mill: "Lanificio Ardesia",
		origin: "Biella, Italy",
		composition: "100% wool, Super 110s",
		weightGsm: 260,
		weave: "twill",
		weaveLabel: "Twill",
		season: "Year-round",
		color: "Navy",
		colorHex: "#1F2A44",
		description:
			"A dense, smooth twill that recovers from creasing overnight. The workhorse navy every wardrobe starts with.",
		careNotes: WOOL_CARE,
	},
	{
		slug: "charcoal-flannel",
		name: "Charcoal Flannel",
		mill: "Harrowgate Mills",
		origin: "Yorkshire, England",
		composition: "100% wool",
		weightGsm: 320,
		weave: "flannel",
		weaveLabel: "Flannel",
		season: "Autumn / Winter",
		color: "Charcoal",
		colorHex: "#3A3B3E",
		description: "Milled for a soft, brushed hand and a matte face. Drapes heavily and keeps its warmth on cold mornings.",
		careNotes: WOOL_CARE,
	},
	{
		slug: "mid-grey-sharkskin",
		name: "Mid Grey Sharkskin",
		mill: "Lanificio Ardesia",
		origin: "Biella, Italy",
		composition: "100% wool, Super 120s",
		weightGsm: 250,
		weave: "sharkskin",
		weaveLabel: "Sharkskin",
		season: "Year-round",
		color: "Mid grey",
		colorHex: "#7B7F86",
		description: "Two tones of yarn woven in a step pattern give a subtle lustre that changes with the light.",
		careNotes: WOOL_CARE,
	},
	{
		slug: "grey-prince-of-wales",
		name: "Grey Prince of Wales Check",
		mill: "Harrowgate Mills",
		origin: "Yorkshire, England",
		composition: "100% wool",
		weightGsm: 300,
		weave: "glen-check",
		weaveLabel: "Glen check",
		season: "Year-round",
		color: "Grey check",
		colorHex: "#8A8C8E",
		accentHex: "#4F6A8F",
		description: "A classic glen check with a faint blue overcheck. Reads as solid grey across a room, as pattern up close.",
		careNotes: WOOL_CARE,
	},
	{
		slug: "tobacco-glen-check",
		name: "Tobacco Glen Check",
		mill: "Harrowgate Mills",
		origin: "Yorkshire, England",
		composition: "100% wool",
		weightGsm: 290,
		weave: "glen-check",
		weaveLabel: "Glen check",
		season: "Autumn / Winter",
		color: "Tobacco",
		colorHex: "#6B4E36",
		accentHex: "#A47A4A",
		description: "Warm brown checks with a russet overstripe, made for country jackets worn with flannel and suede.",
		careNotes: WOOL_CARE,
	},
	{
		slug: "slate-windowpane",
		name: "Slate Windowpane",
		mill: "Lanificio Ardesia",
		origin: "Biella, Italy",
		composition: "98% wool, 2% elastane",
		weightGsm: 270,
		weave: "windowpane",
		weaveLabel: "Windowpane",
		season: "Year-round",
		color: "Slate blue",
		colorHex: "#4A5A70",
		accentHex: "#B9A27A",
		description: "A slate ground with a fine camel windowpane. A touch of stretch makes it an easy travelling jacket.",
		careNotes: WOOL_CARE,
	},
	{
		slug: "forest-tartan",
		name: "Forest Tartan",
		mill: "Kelso Weavers",
		origin: "Scottish Borders",
		composition: "100% lambswool",
		weightGsm: 340,
		weave: "tartan",
		weaveLabel: "Tartan",
		season: "Autumn / Winter",
		color: "Forest green",
		colorHex: "#2F4A3A",
		accentHex: "#7A2430",
		description:
			"Deep green and navy setts crossed with a thin red line. Woven to be worn at the fireside, not the boardroom.",
		careNotes: WOOL_CARE,
	},
	{
		slug: "olive-herringbone",
		name: "Olive Herringbone Tweed",
		mill: "Kelso Weavers",
		origin: "Scottish Borders",
		composition: "100% wool",
		weightGsm: 420,
		weave: "herringbone",
		weaveLabel: "Herringbone",
		season: "Autumn / Winter",
		color: "Olive",
		colorHex: "#5E6340",
		description:
			"A firm, springy tweed with a broken herringbone. Shrugs off drizzle and softens beautifully with years of wear.",
		careNotes: WOOL_CARE,
	},
	{
		slug: "stone-hopsack",
		name: "Stone Hopsack",
		mill: "Kelso Weavers",
		origin: "Scottish Borders",
		composition: "100% wool",
		weightGsm: 270,
		weave: "hopsack",
		weaveLabel: "Hopsack",
		season: "Spring / Summer",
		color: "Stone",
		colorHex: "#A89F8C",
		description: "An open basket weave that lets air through. Keeps its shape in heat where a plain weave would wilt.",
		careNotes: WOOL_CARE,
	},
	{
		slug: "oatmeal-boucle",
		name: "Oatmeal Bouclé",
		mill: "Lanificio Ardesia",
		origin: "Biella, Italy",
		composition: "70% wool, 30% alpaca",
		weightGsm: 380,
		weave: "boucle",
		weaveLabel: "Bouclé",
		season: "Autumn / Winter",
		color: "Oatmeal",
		colorHex: "#CDBFA6",
		description: "Looped yarns give a nubbly, cloud-like surface. Light for its warmth and very soft against the hand.",
		careNotes: WOOL_CARE,
	},
	{
		slug: "sand-linen",
		name: "Sand Linen",
		mill: "Atelier Lin Normand",
		origin: "Normandy, France",
		composition: "100% linen",
		weightGsm: 240,
		weave: "linen",
		weaveLabel: "Plain linen",
		season: "Spring / Summer",
		color: "Sand",
		colorHex: "#CBB894",
		description: "Long-staple flax with an irregular slub. Crumples gracefully and breathes through the hottest afternoons.",
		careNotes: LINEN_CARE,
	},
	{
		slug: "midnight-barathea",
		name: "Midnight Barathea",
		mill: "Seta di Lario",
		origin: "Como, Italy",
		composition: "100% wool, silk satin facings",
		weightGsm: 280,
		weave: "barathea",
		weaveLabel: "Barathea",
		season: "Evening",
		color: "Midnight blue",
		colorHex: "#151B2E",
		description: "A pebbled evening cloth in midnight blue, which reads blacker than black under artificial light.",
		careNotes: WOOL_CARE,
	},
	{
		slug: "black-velvet",
		name: "Black Cotton Velvet",
		mill: "Seta di Lario",
		origin: "Como, Italy",
		composition: "100% cotton",
		weightGsm: 360,
		weave: "velvet",
		weaveLabel: "Velvet",
		season: "Evening",
		color: "Black",
		colorHex: "#141414",
		description: "A short, dense pile that catches the light at every fold. Made for smoking jackets and winter parties.",
		careNotes: "Dry clean only. Steam from the back; never press the pile directly.",
	},
	{
		slug: "ivory-wool-silk",
		name: "Ivory Wool & Silk",
		mill: "Seta di Lario",
		origin: "Como, Italy",
		composition: "85% wool, 15% silk",
		weightGsm: 250,
		weave: "barathea",
		weaveLabel: "Plain weave",
		season: "Evening",
		color: "Ivory",
		colorHex: "#EFE9DC",
		description: "A warm ivory with a faint silk sheen for summer black tie and destination weddings.",
		careNotes: WOOL_CARE,
	},
	{
		slug: "white-poplin",
		name: "White Cotton Poplin",
		mill: "Filatura Alba",
		origin: "Varese, Italy",
		composition: "100% cotton, two-ply 100s",
		weightGsm: 110,
		weave: "poplin",
		weaveLabel: "Poplin",
		season: "Year-round",
		color: "White",
		colorHex: "#F4F2EC",
		description: "Crisp, smooth and cool, with a clean finish that takes a sharp press.",
		careNotes: COTTON_CARE,
	},
	{
		slug: "sky-oxford",
		name: "Sky Oxford Cloth",
		mill: "Filatura Alba",
		origin: "Varese, Italy",
		composition: "100% cotton",
		weightGsm: 140,
		weave: "oxford",
		weaveLabel: "Oxford",
		season: "Year-round",
		color: "Sky blue",
		colorHex: "#A9C4DD",
		description: "A soft basket-weave oxford in pale blue that grows more comfortable with every wash.",
		careNotes: COTTON_CARE,
	},
	{
		slug: "oxblood-grenadine",
		name: "Oxblood Grenadine Silk",
		mill: "Seta di Lario",
		origin: "Como, Italy",
		composition: "100% silk",
		weightGsm: 140,
		weave: "grenadine",
		weaveLabel: "Grenadine (garza grossa)",
		season: "Year-round",
		color: "Oxblood",
		colorHex: "#6E1F2A",
		description: "An open leno weave silk with a textured, almost knitted look. Ties a firm, neat knot.",
		careNotes: SILK_CARE,
	},
	{
		slug: "printed-silk-twill",
		name: "Printed Silk Twill",
		mill: "Seta di Lario",
		origin: "Como, Italy",
		composition: "100% silk",
		weightGsm: 75,
		weave: "silk-twill",
		weaveLabel: "Silk twill",
		season: "Year-round",
		color: "Antique brass",
		colorHex: "#9A7B45",
		accentHex: "#1F2A44",
		description: "Hand-rolled silk twill printed with small medallions. Light enough to puff, firm enough to fold.",
		careNotes: SILK_CARE,
	},
];

export const fabricBySlug = (slug: string): FabricDef => {
	const fabric = FABRICS.find((f) => f.slug === slug);
	if (!fabric) throw new Error(`demo data references unknown fabric "${slug}"`);
	return fabric;
};
