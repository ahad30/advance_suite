import sequelize from "@libs/db/connection";
import { storage } from "@libs/storage/storage";
import { FabricModel } from "@models/index";
import { buildPageMeta, type PageMeta, type PageRequest } from "@utils/db/paginate";
import { NotFoundError } from "@utils/shared/app-errors";
import { validate } from "@utils/validation/validate";
import { QueryTypes } from "sequelize";
import { z } from "zod";

export interface CategoryItem {
	slug: string;
	name: string;
	description: string | null;
	image: string | null;
	productCount: number;
}

export interface CollectionItem {
	slug: string;
	name: string;
	description: string | null;
	heroImage: string | null;
	isFeatured: boolean;
	productCount: number;
}

export interface FabricItem {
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
	description: string | null;
	careNotes: string | null;
	productCount: number;
}

export interface FabricPage {
	rows: FabricItem[];
	meta: PageMeta & { options: { weaves: string[]; seasons: string[] } };
}

const LIVE_PRODUCT_COUNT = (fk: string) =>
	`(SELECT count(*)::int FROM products p WHERE p.${fk} AND p.status = 'active' AND p.deleted_at IS NULL)`;

const imageUrl = (path: string | null) => (path ? storage.url(path) : null);

/** GET /categories: active categories in menu order, each with how many live products it holds. */
async function categories(): Promise<CategoryItem[]> {
	const rows = await sequelize.query<CategoryItem>(
		`SELECT c.slug, c.name, c.description, c.image, ${LIVE_PRODUCT_COUNT("category_id = c.id")} AS "productCount"
		 FROM categories c WHERE c.is_active AND c.deleted_at IS NULL ORDER BY c.sort_order, c.name`,
		{ type: QueryTypes.SELECT },
	);
	return rows.map((r) => ({ ...r, image: imageUrl(r.image) }));
}

const COLLECTION_COUNT = `(SELECT count(*)::int FROM product_collections pc JOIN products p ON p.id = pc.product_id
	WHERE pc.collection_id = c.id AND p.status = 'active' AND p.deleted_at IS NULL)`;

const toCollection = (r: CollectionItem) => ({ ...r, heroImage: imageUrl(r.heroImage) });

/** GET /collections: featured first, then by sort order. */
async function collections(): Promise<CollectionItem[]> {
	const rows = await sequelize.query<CollectionItem>(
		`SELECT c.slug, c.name, c.description, c.hero_image AS "heroImage", c.is_featured AS "isFeatured",
			${COLLECTION_COUNT} AS "productCount"
		 FROM collections c WHERE c.deleted_at IS NULL ORDER BY c.is_featured DESC, c.sort_order, c.name`,
		{ type: QueryTypes.SELECT },
	);
	return rows.map(toCollection);
}

/** GET /collections/:slug: the collection itself; its products come from GET /products?collection=slug. */
async function collection(slug: string): Promise<CollectionItem> {
	const [row] = await sequelize.query<CollectionItem>(
		`SELECT c.slug, c.name, c.description, c.hero_image AS "heroImage", c.is_featured AS "isFeatured",
			${COLLECTION_COUNT} AS "productCount"
		 FROM collections c WHERE c.slug = :slug AND c.deleted_at IS NULL`,
		{ type: QueryTypes.SELECT, replacements: { slug } },
	);
	if (!row) throw new NotFoundError({ message: "This collection does not exist." });
	return toCollection(row);
}

const blankToUndefined = (v: unknown) => (typeof v === "string" && v.trim() === "" ? undefined : v);
const text = z.preprocess(blankToUndefined, z.string().trim().max(60, "Too long").optional());
const grams = (label: string) =>
	z.preprocess(
		blankToUndefined,
		z.coerce
			.number({ error: `${label} must be a number of grams` })
			.int(`${label} must be whole grams`)
			.min(0)
			.max(2000)
			.optional(),
	);

const fabricQuerySchema = z
	.object({ weave: text, season: text, composition: text, minWeight: grams("minWeight"), maxWeight: grams("maxWeight") })
	.refine((v) => v.minWeight === undefined || v.maxWeight === undefined || v.minWeight <= v.maxWeight, {
		path: ["maxWeight"],
		message: "maxWeight must be at least minWeight",
	});

const FABRIC_COLUMNS = `f.slug, f.name, f.mill, f.origin, f.composition, f.weight_gsm AS "weightGsm", f.weave, f.season,
	f.color, f.color_hex AS "colorHex", f.swatch_image AS "swatchImage", f.description, f.care_notes AS "careNotes",
	${LIVE_PRODUCT_COUNT("fabric_id = f.id")} AS "productCount"`;

const toFabric = (r: FabricItem): FabricItem => ({ ...r, swatchImage: imageUrl(r.swatchImage) });

/**
 * GET /fabrics: the fabric library. Weave and season match whole values ignoring case ("flannel"),
 * composition matches any part ("linen"). `meta.options` lists every weave and season for the filter menus.
 */
async function fabrics(query: Record<string, unknown>, pr: PageRequest): Promise<FabricPage> {
	const q = validate(fabricQuerySchema, query);
	const parts = ["f.deleted_at IS NULL"];
	const replacements: Record<string, unknown> = { limit: pr.limit, offset: pr.offset };
	if (q.weave) {
		parts.push("lower(f.weave) = lower(:weave)");
		replacements.weave = q.weave;
	}
	if (q.season) {
		parts.push("lower(f.season) = lower(:season)");
		replacements.season = q.season;
	}
	if (q.composition) {
		parts.push("f.composition ILIKE :composition");
		replacements.composition = `%${q.composition.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
	}
	if (q.minWeight !== undefined) {
		parts.push("f.weight_gsm >= :minWeight");
		replacements.minWeight = q.minWeight;
	}
	if (q.maxWeight !== undefined) {
		parts.push("f.weight_gsm <= :maxWeight");
		replacements.maxWeight = q.maxWeight;
	}
	const where = parts.join(" AND ");

	const [rows, [{ total }], options] = await Promise.all([
		sequelize.query<FabricItem>(
			`SELECT ${FABRIC_COLUMNS} FROM fabrics f WHERE ${where} ORDER BY f.name, f.id LIMIT :limit OFFSET :offset`,
			{ type: QueryTypes.SELECT, replacements },
		),
		sequelize.query<{ total: number }>(`SELECT count(*)::int AS total FROM fabrics f WHERE ${where}`, {
			type: QueryTypes.SELECT,
			replacements,
		}),
		FabricModel.findAll({ attributes: ["weave", "season"] }),
	]);
	return {
		rows: rows.map(toFabric),
		meta: {
			...buildPageMeta(total, pr),
			options: {
				weaves: [...new Set(options.map((o) => o.weave))].sort(),
				seasons: [...new Set(options.map((o) => o.season))].sort(),
			},
		},
	};
}

/** GET /fabrics/:slug */
async function fabric(slug: string): Promise<FabricItem> {
	const [row] = await sequelize.query<FabricItem>(
		`SELECT ${FABRIC_COLUMNS} FROM fabrics f WHERE f.slug = :slug AND f.deleted_at IS NULL`,
		{ type: QueryTypes.SELECT, replacements: { slug } },
	);
	if (!row) throw new NotFoundError({ message: "This fabric does not exist." });
	return toFabric(row);
}

export const CatalogServ = { categories, collections, collection, fabrics, fabric };
