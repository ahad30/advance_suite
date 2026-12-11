import { storage } from "@libs/storage/storage";
import { LOW_STOCK_THRESHOLD, SIZES, type Fit, type ImageType } from "@utils/shared/constants";

export type Availability = "in_stock" | "low_stock" | "sold_out";
export type Badge = "new" | "sale" | "low_stock" | "sold_out";

export interface ImageSource {
	url: string;
	alt: string;
	type: ImageType;
	position: number;
	width: number | null;
	height: number | null;
	blurDataUrl: string | null;
}

export interface VariantSource {
	size: string;
	color: string;
	colorHex: string;
	stock: number;
}

/** What a product row must carry to become a card; Sequelize instances and plain test objects both fit. */
export interface CardSource {
	id: string;
	slug: string;
	title: string;
	fit: Fit;
	basePrice: number;
	compareAtPrice: number | null;
	currency: string;
	isNew: boolean;
	ratingAvg: number;
	ratingCount: number;
	category?: { slug: string; name: string } | null;
	images?: ImageSource[];
	variants?: VariantSource[];
}

export interface CardImage {
	url: string;
	alt: string;
	type: ImageType;
	width: number | null;
	height: number | null;
	blurDataUrl: string | null;
}

export interface ProductCard {
	id: string;
	slug: string;
	title: string;
	category: { slug: string; name: string } | null;
	fit: Fit;
	price: number;
	compareAtPrice: number | null;
	currency: string;
	isNew: boolean;
	isOnSale: boolean;
	rating: { avg: number; count: number };
	images: CardImage[];
	swatches: { name: string; hex: string }[];
	sizes: { size: string; availability: Availability }[];
	availability: Availability;
	badges: Badge[];
}

/** Stock is never published as a number: only a status, plus how many are left once it is low enough to say "Only 2 left". */
export function availabilityOf(stock: number): { availability: Availability; stockLeft: number | null } {
	if (stock <= 0) return { availability: "sold_out", stockLeft: null };
	if (stock <= LOW_STOCK_THRESHOLD) return { availability: "low_stock", stockLeft: stock };
	return { availability: "in_stock", stockLeft: null };
}

const SIZE_ORDER = new Map<string, number>(SIZES.map((s, i) => [s, i]));
export const bySizeOrder = (a: string, b: string) => (SIZE_ORDER.get(a) ?? 999) - (SIZE_ORDER.get(b) ?? 999);

export const toCardImage = (img: ImageSource): CardImage => ({
	url: storage.url(img.url),
	alt: img.alt,
	type: img.type,
	width: img.width,
	height: img.height,
	blurDataUrl: img.blurDataUrl,
});

export function toProductCard(p: CardSource): ProductCard {
	const variants = p.variants ?? [];

	const stockBySize = new Map<string, number>();
	const swatches = new Map<string, { name: string; hex: string }>();
	for (const v of variants) {
		stockBySize.set(v.size, (stockBySize.get(v.size) ?? 0) + v.stock);
		if (!swatches.has(v.color.toLowerCase())) swatches.set(v.color.toLowerCase(), { name: v.color, hex: v.colorHex });
	}
	const sizes = [...stockBySize.entries()]
		.sort(([a], [b]) => bySizeOrder(a, b))
		.map(([size, stock]) => ({ size, availability: availabilityOf(stock).availability }));

	const totalStock = variants.reduce((sum, v) => sum + v.stock, 0);
	const { availability } = availabilityOf(totalStock);
	const isOnSale = p.compareAtPrice !== null && p.compareAtPrice > p.basePrice;

	const badges: Badge[] = [];
	if (availability === "sold_out") badges.push("sold_out");
	if (p.isNew) badges.push("new");
	if (isOnSale) badges.push("sale");
	if (availability === "low_stock") badges.push("low_stock");

	return {
		id: p.id,
		slug: p.slug,
		title: p.title,
		category: p.category ? { slug: p.category.slug, name: p.category.name } : null,
		fit: p.fit,
		price: p.basePrice,
		compareAtPrice: p.compareAtPrice,
		currency: p.currency,
		isNew: p.isNew,
		isOnSale,
		rating: { avg: Number(p.ratingAvg), count: p.ratingCount },
		images: [...(p.images ?? [])]
			.sort((a, b) => a.position - b.position)
			.slice(0, 2)
			.map(toCardImage),
		swatches: [...swatches.values()],
		sizes,
		availability,
		badges,
	};
}
