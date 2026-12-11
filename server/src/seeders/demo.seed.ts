import configs from "@configs/config";
import sequelize from "@libs/db/connection";
import {
	CategoryModel,
	CollectionModel,
	CouponModel,
	FabricModel,
	JournalPostModel,
	ProductCollectionModel,
	ProductImageModel,
	ProductModel,
	ProductVariantModel,
	ReviewModel,
} from "@models/index";
import { SIZE_GROUPS, type FitFeedback, type ImageType } from "@utils/shared/constants";
import { slugify } from "@utils/shared/format";
import type { CreationAttributes } from "sequelize";
import { toCents } from "@utils/shared/money";
import {
	CATEGORY_COPY,
	COLLECTIONS,
	couponDefs,
	FIT_FEEDBACK_WEIGHTS,
	JOURNAL_POSTS,
	RATING_WEIGHTS,
	REVIEW_TEXT,
	REVIEWER_NAMES,
} from "./demo-data/content";
import { FABRICS, fabricBySlug, type FabricDef } from "./demo-data/fabrics";
import { PRODUCTS, type GarmentKind, type ProductDef } from "./demo-data/products";
import { createRng, type Rng } from "./demo-data/random";
import {
	collectionHeroJob,
	type ImageJob,
	type ImageView,
	journalCoverJob,
	productImageJob,
	renderJobs,
	swatchFor,
	swatchJob,
} from "./images";

type Log = (msg: string) => void;

const DAY_MS = 24 * 60 * 60 * 1000;
const SEED = 20261211;
const SOLD_OUT_TITLE = "Black Velvet Shawl Dinner Jacket";
const LONG_SIZES = ["46L", "48L"];

const KIND_LABEL: Record<GarmentKind, string> = {
	jacket: "jacket",
	"db-jacket": "double-breasted jacket",
	"dinner-jacket": "dinner jacket",
	suit: "suit",
	tuxedo: "tuxedo",
	trousers: "trousers",
	waistcoat: "waistcoat",
	shirt: "shirt",
	tie: "tie",
	"bow-tie": "bow tie",
	"pocket-square": "pocket square",
	braces: "braces",
};

const ACCESSORY_KINDS: GarmentKind[] = ["tie", "bow-tie", "pocket-square", "braces"];
const isAccessory = (p: ProductDef) => ACCESSORY_KINDS.includes(p.kind);

function sizesFor(p: ProductDef, rng: Rng): string[] {
	const pickSome = (group: readonly string[], min: number, max: number) => {
		const chosen = new Set(rng.shuffle(group).slice(0, rng.int(min, Math.min(max, group.length))));
		return group.filter((s) => chosen.has(s));
	};
	if (p.kind === "trousers") return pickSome(SIZE_GROUPS.trouser, 6, 8);
	if (p.kind === "shirt") return pickSome(SIZE_GROUPS.shirt, 6, 7);
	return pickSome(SIZE_GROUPS.jacket, 6, 10);
}

function stockFor(rng: Rng, soldOut: boolean): number {
	if (soldOut) return 0;
	return rng.weighted([
		[0, 12],
		[rng.int(1, 3), 15],
		[rng.int(4, 25), 73],
	] as const);
}

const skuCode = (value: string) =>
	value
		.replace(/[^A-Za-z0-9 ]/g, "")
		.split(/\s+/)
		.map((w) => w.slice(0, 3).toUpperCase())
		.join("")
		.slice(0, 8);

function describe(p: ProductDef, fabric: FabricDef | null): { short: string; long: string } {
	const label = KIND_LABEL[p.kind];
	const short = fabric
		? `${fabric.name} ${label} from ${fabric.mill}, in a ${p.fit} fit.`
		: `Pure silk moiré ${label} with brass fittings and leather ends.`;
	const details = [
		fabric
			? `- **Cloth:** ${fabric.composition}, ${fabric.weightGsm} g/m², woven by ${fabric.mill} in ${fabric.origin}`
			: null,
		`- **Fit:** ${p.fit[0].toUpperCase()}${p.fit.slice(1)}`,
		p.lapel ? `- **Lapel:** ${p.lapel}` : null,
		p.closure ? `- **Closure:** ${p.closure}` : null,
		p.lining ? `- **Lining:** ${p.lining}` : null,
		isAccessory(p) ? "- **Made in:** Como, Italy" : "- **Made in:** Portugal, in a family-run workshop",
	].filter(Boolean);
	const long = [CATEGORY_COPY[p.category] ?? "", fabric?.description ?? "", "### Details", details.join("\n")]
		.filter(Boolean)
		.join("\n\n");
	return { short: short.slice(0, 300), long };
}

interface ProductPlan {
	def: ProductDef;
	slug: string;
	fabric: FabricDef | null;
	views: { view: ImageView; type: ImageType; colourHex?: string; accent?: string }[];
	daysAgo: number;
}

function planViews(p: ProductDef, count: number): ProductPlan["views"] {
	if (isAccessory(p) && p.colours) {
		const [c1, c2, c3] = p.colours;
		const all: ProductPlan["views"] = [
			{ view: "front", type: "front", colourHex: c1.hex },
			{ view: "front", type: "front", colourHex: c2.hex },
			{ view: "detail", type: "detail", colourHex: c1.hex },
			{ view: "lifestyle", type: "lifestyle", colourHex: c1.hex },
			{ view: "front", type: "front", colourHex: c3.hex },
		];
		return all.slice(0, count);
	}
	const all: ProductPlan["views"] = [
		{ view: "front", type: "front" },
		{ view: "back", type: "back" },
		{ view: "detail", type: "detail" },
		{ view: "lifestyle", type: "lifestyle" },
		{ view: "front", type: "lifestyle", accent: "#1F2A44" },
	];
	return all.slice(0, count);
}

/**
 * Demo catalogue for local development and the API tests: fabrics, collections, 48 products with images, variants and
 * reviews, journal posts and coupons. Skips everything when products already exist, so it is safe to run twice.
 */
export async function seedDemo(log: Log = () => {}): Promise<void> {
	if ((await ProductModel.count({ paranoid: false })) > 0) {
		log("demo seed: products already exist, skipping");
		return;
	}
	const rng = createRng(SEED);
	const now = new Date();
	const daysAgo = (d: number) => new Date(now.getTime() - d * DAY_MS);

	// ---- plan (deterministic) ----
	const newIndexes = new Set(rng.shuffle(PRODUCTS.map((_, i) => i)).slice(0, 10));
	const plans: ProductPlan[] = PRODUCTS.map((def, i) => ({
		def,
		slug: slugify(def.title),
		fabric: def.fabric ? fabricBySlug(def.fabric) : null,
		views: planViews(def, rng.int(3, 5)),
		daysAgo: newIndexes.has(i) ? rng.int(1, 28) : rng.int(35, 220),
	}));

	// ---- images ----
	const started = Date.now();
	const fabricJobs = FABRICS.map((f) => swatchJob(f.slug, swatchFor(f)));
	const productJobs: ImageJob[][] = plans.map((pl) =>
		pl.views.map((v, idx) => {
			const swatch = swatchFor(pl.fabric, v.colourHex ?? (pl.fabric ? undefined : pl.def.colours?.[0].hex));
			return productImageJob(pl.slug, idx, pl.def.kind, v.view, v.accent ? { ...swatch, accent: v.accent } : swatch);
		}),
	);
	const collectionPlans = COLLECTIONS.map((c) => {
		const members = plans.filter((pl) => c.matches(pl.def));
		const heroMembers = members.filter((m) => !isAccessory(m.def)).slice(0, 3);
		return {
			def: c,
			slug: slugify(c.name),
			members,
			job: collectionHeroJob(
				slugify(c.name),
				heroMembers.map((m) => swatchFor(m.fabric)),
				heroMembers.map((m) => m.def.kind),
			),
		};
	});
	const journalJobs = JOURNAL_POSTS.map((j) => journalCoverJob(slugify(j.title), swatchFor(fabricBySlug(j.coverFabric))));

	const fabricImages = await renderJobs(fabricJobs, configs.SEED_IMAGES);
	const productImages = await Promise.all(productJobs.map((jobs) => renderJobs(jobs, configs.SEED_IMAGES)));
	const collectionImages = await renderJobs(
		collectionPlans.map((c) => c.job),
		configs.SEED_IMAGES,
	);
	const journalImages = await renderJobs(journalJobs, configs.SEED_IMAGES);
	if (configs.SEED_IMAGES) log(`demo seed: images ready in ${((Date.now() - started) / 1000).toFixed(1)}s`);

	// ---- rows ----
	await sequelize.transaction(async (transaction) => {
		const categories = await CategoryModel.findAll({ transaction });
		const categoryId = new Map(categories.map((c) => [c.name, c.id]));

		const fabricRows = await FabricModel.bulkCreate(
			FABRICS.map((f, i) => ({
				name: f.name,
				slug: f.slug,
				mill: f.mill,
				origin: f.origin,
				composition: f.composition,
				weightGsm: f.weightGsm,
				weave: f.weaveLabel,
				season: f.season,
				color: f.color,
				colorHex: f.colorHex,
				swatchImage: fabricImages[i].url,
				description: f.description,
				careNotes: f.careNotes,
			})),
			{ transaction, returning: true },
		);
		const fabricId = new Map(fabricRows.map((f) => [f.slug, f.id]));

		const productIds: string[] = [];
		const variantRows: CreationAttributes<ProductVariantModel>[] = [];
		const imageRows: CreationAttributes<ProductImageModel>[] = [];
		const reviewRows: CreationAttributes<ReviewModel>[] = [];
		const ratingStats: { sum: number; count: number }[] = [];

		for (const [i, pl] of plans.entries()) {
			const { def, fabric } = pl;
			const catId = categoryId.get(def.category);
			if (!catId) throw new Error(`demo product "${def.title}" uses unknown category "${def.category}"`);
			const { short, long } = describe(def, fabric);
			const createdAt = daysAgo(pl.daysAgo);
			const product = await ProductModel.create(
				{
					title: def.title,
					slug: pl.slug,
					shortDescription: short,
					description: long,
					categoryId: catId,
					fabricId: fabric ? (fabricId.get(fabric.slug) ?? null) : null,
					basePrice: toCents(def.price),
					compareAtPrice: def.compareAt ? toCents(def.compareAt) : null,
					currency: configs.CURRENCY,
					fit: def.fit,
					lapelStyle: def.lapel ?? null,
					closure: def.closure ?? null,
					lining: def.lining ?? null,
					origin: isAccessory(def) ? "Italy" : "Portugal",
					tags: def.tags,
					isFeatured: def.featured ?? false,
					isNew: pl.daysAgo <= 30,
					status: "active",
					popularity: rng.int(20, 1000),
					seoTitle: `${def.title} | Advance Suite`.slice(0, 70),
					seoDescription: short.slice(0, 160),
					createdAt,
					updatedAt: createdAt,
				},
				{ transaction },
			);
			productIds.push(product.id);

			pl.views.forEach((v, idx) => {
				const img = productImages[i][idx];
				const colourName = v.colourHex ? def.colours?.find((c) => c.hex === v.colourHex)?.name : null;
				imageRows.push({
					productId: product.id,
					url: img.url,
					alt: `${def.title}${colourName ? ` in ${colourName.toLowerCase()}` : ""}, ${v.type === "detail" ? "close-up of the cloth" : `${v.view} view`}`,
					position: idx,
					type: v.type,
					width: img.width,
					height: img.height,
					blurDataUrl: img.blurDataUrl || null,
				});
			});

			const soldOut = def.title === SOLD_OUT_TITLE;
			const code = `AS-${skuCode(def.category).slice(0, 3)}${String(i + 1).padStart(3, "0")}`;
			if (isAccessory(def) && def.colours) {
				for (const c of def.colours) {
					variantRows.push({
						productId: product.id,
						sku: `${code}-${skuCode(c.name)}`,
						size: "OS",
						color: c.name,
						colorHex: c.hex,
						stock: stockFor(rng, soldOut),
						priceOverride: null,
					});
				}
			} else {
				for (const size of sizesFor(def, rng)) {
					variantRows.push({
						productId: product.id,
						sku: `${code}-${size.replace(".", "")}`,
						size,
						color: fabric?.color ?? "Standard",
						colorHex: fabric?.colorHex ?? "#6F7277",
						stock: stockFor(rng, soldOut),
						//? the longest jackets use more cloth, so they cost a little more
						priceOverride: LONG_SIZES.includes(size) ? toCents(def.price + 20) : null,
					});
				}
			}

			const stats = { sum: 0, count: 0 };
			const reviewCount = rng.int(0, 12);
			for (let r = 0; r < reviewCount; r++) {
				const rating = rng.weighted(RATING_WEIGHTS);
				const text = rng.pick(REVIEW_TEXT[rating]);
				const at = daysAgo(rng.int(0, Math.max(0, pl.daysAgo - 1)));
				reviewRows.push({
					productId: product.id,
					userId: null,
					authorName: rng.pick(REVIEWER_NAMES),
					authorEmail: null,
					rating,
					title: text.title,
					body: text.body,
					fitFeedback: isAccessory(def) ? null : (rng.weighted(FIT_FEEDBACK_WEIGHTS) as FitFeedback),
					isVerified: rng.chance(0.6),
					isApproved: true,
					createdAt: at,
					updatedAt: at,
				});
				stats.sum += rating;
				stats.count += 1;
			}
			ratingStats.push(stats);
		}

		await ProductImageModel.bulkCreate(imageRows, { transaction });
		await ProductVariantModel.bulkCreate(variantRows, { transaction });
		await ReviewModel.bulkCreate(reviewRows, { transaction });
		for (const [i, id] of productIds.entries()) {
			const { sum, count } = ratingStats[i];
			await ProductModel.update(
				{ ratingAvg: count ? Math.round((sum / count) * 100) / 100 : 0, ratingCount: count },
				{ where: { id }, transaction },
			);
		}

		for (const category of categories) {
			const first = plans.findIndex((pl) => pl.def.category === category.name);
			if (first >= 0) await category.update({ image: productImages[first][0].url }, { transaction });
		}

		for (const [i, c] of collectionPlans.entries()) {
			const collection = await CollectionModel.create(
				{
					name: c.def.name,
					slug: c.slug,
					description: c.def.description,
					heroImage: collectionImages[i].url,
					isFeatured: c.def.isFeatured,
					sortOrder: i,
				},
				{ transaction },
			);
			await ProductCollectionModel.bulkCreate(
				c.members.map((m, position) => ({
					productId: productIds[plans.indexOf(m)],
					collectionId: collection.id,
					position,
				})),
				{ transaction },
			);
		}

		await JournalPostModel.bulkCreate(
			JOURNAL_POSTS.map((j, i) => ({
				title: j.title,
				slug: slugify(j.title),
				excerpt: j.excerpt,
				coverImage: journalImages[i].url,
				body: j.body,
				tags: j.tags,
				author: j.author,
				readingMinutes: Math.max(1, Math.ceil(j.body.split(/\s+/).length / 200)),
				publishedAt: daysAgo(j.daysAgo),
			})),
			{ transaction },
		);

		await CouponModel.bulkCreate(couponDefs(now), { transaction });

		log(
			`demo seed: ${FABRICS.length} fabrics, ${plans.length} products, ${imageRows.length} images, ${variantRows.length} variants, ` +
				`${reviewRows.length} reviews, ${COLLECTIONS.length} collections, ${JOURNAL_POSTS.length} journal posts, 3 coupons`,
		);
	});
}
