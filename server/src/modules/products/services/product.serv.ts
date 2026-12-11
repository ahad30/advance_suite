import sequelize from "@libs/db/connection";
import { storage } from "@libs/storage/storage";
import { CategoryModel, CollectionModel, FabricModel, ProductImageModel, ProductModel, ProductVariantModel } from "@models/index";
import { colorDistance } from "@modules/shared/color";
import { buildPageMeta, type Page, type PageRequest } from "@utils/db/paginate";
import { NotFoundError } from "@utils/shared/app-errors";
import { FIT_FEEDBACK_KEYS, type FitFeedback } from "@utils/shared/constants";
import { Op, QueryTypes } from "sequelize";
import {
	availabilityOf,
	bySizeOrder,
	toCardImage,
	toProductCard,
	type Availability,
	type CardImage,
	type CardSource,
	type ProductCard,
} from "../product-card";
import type { ProductFilters } from "../product-query";
import { ACTIVE_PRODUCT, productOrder, productWhere } from "../product-sql";

type ProductRow = ProductModel & {
	category?: CategoryModel | null;
	fabric?: FabricModel | null;
	images?: ProductImageModel[];
	variants?: ProductVariantModel[];
	collections?: CollectionModel[];
};

//? the detail page needs every image and the full rating breakdown, so both replace the card's shorter versions
export interface ProductDetail extends Omit<ProductCard, "images" | "rating"> {
	images: CardImage[];
	rating: RatingSummary;
	shortDescription: string;
	description: string;
	lapelStyle: string | null;
	closure: string | null;
	lining: string | null;
	origin: string | null;
	tags: string[];
	seoTitle: string | null;
	seoDescription: string | null;
	fabric: FabricSummary | null;
	collections: { slug: string; name: string }[];
	variants: VariantDetail[];
}

export interface FabricSummary {
	slug: string;
	name: string;
	mill: string;
	origin: string;
	composition: string;
	weightGsm: number;
	weave: string;
	season: string;
	color: string;
	colorHex: string;
	swatchImage: string | null;
	careNotes: string | null;
}

export interface VariantDetail {
	id: string;
	sku: string;
	size: string;
	color: string;
	colorHex: string;
	price: number;
	availability: Availability;
	stockLeft: number | null;
}

export interface RatingSummary {
	avg: number;
	count: number;
	histogram: Record<"1" | "2" | "3" | "4" | "5", number>;
	fit: Record<FitFeedback, number>;
}

const CARD_VARIANT_ATTRS = ["size", "color", "colorHex", "stock"];
const LOOK_CATEGORIES = ["trousers", "waistcoats", "shirts", "accessories"];
export const RELATED_DEFAULT = 8;
export const RELATED_MAX = 12;

/** Loads cards for the given ids and returns them in the same order; the eager loads run as separate queries, so no row fan-out. */
async function cardsFor(ids: string[]): Promise<ProductCard[]> {
	if (ids.length === 0) return [];
	const rows = (await ProductModel.findAll({
		where: { id: ids },
		include: [
			{ model: CategoryModel, as: "category", attributes: ["slug", "name"] },
			{
				model: ProductImageModel,
				as: "images",
				separate: true,
				where: { position: { [Op.lt]: 2 } },
				order: [["position", "ASC"]],
			},
			{ model: ProductVariantModel, as: "variants", separate: true, attributes: ["productId", ...CARD_VARIANT_ATTRS] },
		],
	})) as ProductRow[];
	const byId = new Map(rows.map((r) => [r.id, toProductCard(r as unknown as CardSource)]));
	return ids.flatMap((id) => byId.get(id) ?? []);
}

/** GET /products: one page of cards matching the filters, with `meta.total` counted from the same WHERE clause. */
async function list(filters: ProductFilters, pr: PageRequest): Promise<Page<ProductCard>> {
	const where = productWhere(filters);
	const replacements = { ...where.replacements, limit: pr.limit, offset: pr.offset };
	const [ids, [{ total }]] = await Promise.all([
		sequelize.query<{ id: string }>(
			`SELECT p.id FROM products p WHERE ${where.sql} ORDER BY ${productOrder(filters)} LIMIT :limit OFFSET :offset`,
			{ type: QueryTypes.SELECT, replacements },
		),
		sequelize.query<{ total: number }>(`SELECT count(*)::int AS total FROM products p WHERE ${where.sql}`, {
			type: QueryTypes.SELECT,
			replacements: where.replacements,
		}),
	]);
	return { rows: await cardsFor(ids.map((r) => r.id)), meta: buildPageMeta(total, pr) };
}

async function findActiveBySlug(slug: string): Promise<ProductModel> {
	const product = await ProductModel.findOne({
		where: { slug, status: "active" },
		attributes: ["id", "categoryId", "fabricId"],
	});
	if (!product) throw new NotFoundError({ message: "This product is not available." });
	return product;
}

async function ratingSummary(productId: string, avg: number, count: number): Promise<RatingSummary> {
	const rows = await sequelize.query<{ rating: number; fit: FitFeedback | null; n: number }>(
		`SELECT rating, fit_feedback AS fit, count(*)::int AS n FROM reviews
		 WHERE product_id = :productId AND is_approved GROUP BY rating, fit_feedback`,
		{ type: QueryTypes.SELECT, replacements: { productId } },
	);
	const histogram: RatingSummary["histogram"] = { "1": 0, "2": 0, "3": 0, "4": 0, "5": 0 };
	const fit = Object.fromEntries(FIT_FEEDBACK_KEYS.map((k) => [k, 0])) as RatingSummary["fit"];
	for (const r of rows) {
		histogram[String(r.rating) as keyof RatingSummary["histogram"]] += r.n;
		if (r.fit) fit[r.fit] += r.n;
	}
	return { avg: Number(avg), count, histogram, fit };
}

const fabricSummary = (f: FabricModel): FabricSummary => ({
	slug: f.slug,
	name: f.name,
	mill: f.mill,
	origin: f.origin,
	composition: f.composition,
	weightGsm: f.weightGsm,
	weave: f.weave,
	season: f.season,
	color: f.color,
	colorHex: f.colorHex,
	swatchImage: f.swatchImage ? storage.url(f.swatchImage) : null,
	careNotes: f.careNotes,
});

/** GET /products/:slug: drafts, archived and deleted products are a 404, the same as a slug that never existed. */
async function detail(slug: string): Promise<ProductDetail> {
	const p = (await ProductModel.findOne({
		where: { slug, status: "active" },
		include: [
			{ model: CategoryModel, as: "category", attributes: ["slug", "name"] },
			{ model: FabricModel, as: "fabric" },
			{ model: ProductImageModel, as: "images", separate: true, order: [["position", "ASC"]] },
			{ model: ProductVariantModel, as: "variants", separate: true },
			{ model: CollectionModel, as: "collections", attributes: ["slug", "name"], through: { attributes: [] } },
		],
	})) as ProductRow | null;
	if (!p) throw new NotFoundError({ message: "This product is not available." });

	const card = toProductCard(p as unknown as CardSource);
	const variants = [...(p.variants ?? [])]
		.sort((a, b) => a.color.localeCompare(b.color) || bySizeOrder(a.size, b.size))
		.map((v) => ({
			id: v.id,
			sku: v.sku,
			size: v.size,
			color: v.color,
			colorHex: v.colorHex,
			price: v.priceOverride ?? p.basePrice,
			...availabilityOf(v.stock),
		}));

	return {
		...card,
		images: (p.images ?? []).map(toCardImage),
		rating: await ratingSummary(p.id, p.ratingAvg, p.ratingCount),
		shortDescription: p.shortDescription,
		description: p.description,
		lapelStyle: p.lapelStyle,
		closure: p.closure,
		lining: p.lining,
		origin: p.origin,
		tags: p.tags,
		seoTitle: p.seoTitle,
		seoDescription: p.seoDescription,
		fabric: p.fabric ? fabricSummary(p.fabric) : null,
		collections: (p.collections ?? []).map((c) => ({ slug: c.slug, name: c.name })),
		variants,
	};
}

/** Same category ranks highest, then same fabric, then a shared collection; ties go to the more popular product. */
async function related(slug: string, limit: number): Promise<ProductCard[]> {
	const product = await findActiveBySlug(slug);
	const rows = await sequelize.query<{ id: string }>(
		`SELECT p.id FROM products p
		 WHERE ${ACTIVE_PRODUCT} AND p.id <> :id
		 ORDER BY
			(CASE WHEN p.category_id = :categoryId THEN 4 ELSE 0 END)
			+ (CASE WHEN p.fabric_id IS NOT NULL AND p.fabric_id = :fabricId THEN 2 ELSE 0 END)
			+ (CASE WHEN EXISTS (
				SELECT 1 FROM product_collections a JOIN product_collections b ON a.collection_id = b.collection_id
				WHERE a.product_id = p.id AND b.product_id = :id) THEN 1 ELSE 0 END) DESC,
			p.popularity DESC, p.id ASC
		 LIMIT :limit`,
		{
			type: QueryTypes.SELECT,
			replacements: { id: product.id, categoryId: product.categoryId, fabricId: product.fabricId, limit },
		},
	);
	return cardsFor(rows.map((r) => r.id));
}

/**
 * One in-stock piece from each of trousers, waistcoats, shirts and accessories (minus the product's own category),
 * choosing in each the colour closest to this product's cloth.
 */
async function completeTheLook(slug: string): Promise<ProductCard[]> {
	const product = (await ProductModel.findOne({
		where: { slug, status: "active" },
		attributes: ["id", "categoryId"],
		include: [
			{ model: CategoryModel, as: "category", attributes: ["slug"] },
			{ model: FabricModel, as: "fabric", attributes: ["colorHex"] },
			{ model: ProductVariantModel, as: "variants", attributes: ["colorHex"], separate: true },
		],
	})) as ProductRow | null;
	if (!product) throw new NotFoundError({ message: "This product is not available." });

	const reference = product.fabric?.colorHex ?? product.variants?.[0]?.colorHex;
	const targets = LOOK_CATEGORIES.filter((c) => c !== product.category?.slug);
	const candidates = (await ProductModel.findAll({
		where: { status: "active", id: { [Op.ne]: product.id } },
		attributes: ["id", "popularity"],
		include: [
			{ model: CategoryModel, as: "category", attributes: ["slug"], where: { slug: targets } },
			{
				model: ProductVariantModel,
				as: "variants",
				attributes: ["colorHex", "stock"],
				where: { stock: { [Op.gt]: 0 } },
			},
		],
	})) as ProductRow[];

	const picks = targets.flatMap((category) => {
		const scored = candidates
			.filter((c) => c.category?.slug === category)
			.map((c) => ({
				id: c.id,
				popularity: c.popularity,
				distance: reference ? Math.min(...(c.variants ?? []).map((v) => colorDistance(reference, v.colorHex))) : 0,
			}))
			.sort((a, b) => a.distance - b.distance || b.popularity - a.popularity);
		return scored.length ? [scored[0].id] : [];
	});
	return cardsFor(picks);
}

export const ProductServ = { list, detail, related, completeTheLook, findActiveBySlug, cardsFor };
