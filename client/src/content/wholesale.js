//* Original copy for the wholesale pages. Nothing here states a lead time, minimum or certification as fact:
//* those are per-order values, configured in settings and confirmed in a quotation (docs/ROADMAP.md, W1b).

/** Who the wholesale service is for. */
export const WHOLESALE_SEGMENTS = [
	{ title: "Retailers and boutiques", text: "Seasonal ranges and repeat replenishment across a full size run." },
	{
		title: "Uniform programmes",
		text: "Corporate, hospitality and front-of-house tailoring that stays consistent across reorders.",
	},
	{
		title: "Wedding and event parties",
		text: "Matching jackets, suits and accessories for a whole party, sized person by person.",
	},
	{ title: "Private-label brands", text: "Your label, trims and packaging on garments built to your specification." },
];

/** The steps of a wholesale order, shown on the home and wholesale pages. */
export const WHOLESALE_STEPS = [
	{ title: "Send your brief", text: "Garments, quantities by size, fabric and colour, labelling and delivery needs." },
	{ title: "Receive a quotation", text: "Line-by-line pricing with a validity date, revised until it fits your order." },
	{ title: "Approve samples", text: "Optional sample pieces to check fit, cloth and finishing before bulk production." },
	{ title: "Follow production", text: "Each stage is recorded with its date, so you always know where the order is." },
	{ title: "Delivery", text: "Packed to your specification and shipped to the agreed address." },
];

/** What a buyer can specify on a wholesale order. */
export const CUSTOMISATION_OPTIONS = [
	{ title: "Cloth and colour", text: "Choose from the fabric library or describe the cloth you need." },
	{ title: "Size matrix", text: "Quantities per size, including short and long lengths." },
	{ title: "Fit and style", text: "Slim, regular or classic block, with lapel, closure and vent choices." },
	{ title: "Labels and trims", text: "Woven labels, buttons, linings and hang tags." },
	{ title: "Packaging", text: "Garment bags, boxes and per-piece labelling for distribution." },
	{ title: "Specifications", text: "Attach tech packs, sketches or reference images to the request." },
];

/** What private label covers. */
export const PRIVATE_LABEL_OPTIONS = [
	{ title: "Neck and care labels", text: "Woven or printed, with your brand name and care instructions." },
	{ title: "Hang tags and swing tickets", text: "Printed with your branding, prices and barcodes if required." },
	{ title: "Buttons and trims", text: "Engraved buttons, branded zip pulls and contrast trims." },
	{ title: "Linings", text: "Plain, contrast or printed linings, including your own pattern." },
	{ title: "Garment packaging", text: "Branded garment bags, boxes, hangers and tissue." },
	{ title: "Specification packs", text: "Each style documented so a reorder matches the first run." },
];

export const ILLUSTRATIVE_NOTE =
	"Illustrative process for this prototype. Minimum quantities, lead times and stages are set per order and confirmed in the quotation.";
