import configs from "@configs/config";
import sequelize from "@libs/db/connection";
import { QueryTypes } from "sequelize";
import { buildSitemapXml, type SitemapEntry } from "../sitemap-xml";

//? the storefront's public routes without a slug, from the route map in PHASE1_PLAN.md §4
export const STATIC_PATHS = [
	"/",
	"/products",
	"/made-to-measure",
	"/fabrics",
	"/bulk-orders",
	"/our-story",
	"/journal",
	"/contact",
	"/faq",
	"/shipping",
	"/returns",
	"/size-guide",
	"/privacy",
	"/terms",
];

type Row = { slug: string; updated: Date };

/** GET /sitemap.xml: every public page, built fresh on each request from live rows. */
async function sitemap(): Promise<string> {
	const q = (sql: string) => sequelize.query<Row>(sql, { type: QueryTypes.SELECT });
	const [products, categories, collections, fabrics, posts] = await Promise.all([
		q(`SELECT slug, updated_at AS updated FROM products WHERE status = 'active' AND deleted_at IS NULL ORDER BY slug`),
		q(`SELECT slug, updated_at AS updated FROM categories WHERE is_active AND deleted_at IS NULL ORDER BY sort_order, slug`),
		q(`SELECT slug, updated_at AS updated FROM collections WHERE deleted_at IS NULL ORDER BY sort_order, slug`),
		q(`SELECT slug, updated_at AS updated FROM fabrics WHERE deleted_at IS NULL ORDER BY slug`),
		q(
			`SELECT slug, updated_at AS updated FROM journal_posts
			 WHERE published_at IS NOT NULL AND published_at <= now() AND deleted_at IS NULL ORDER BY published_at DESC`,
		),
	]);
	const entries: SitemapEntry[] = [
		...STATIC_PATHS.map((path) => ({ path })),
		...categories.map((r) => ({ path: `/category/${r.slug}`, lastModified: r.updated })),
		...collections.map((r) => ({ path: `/collections/${r.slug}`, lastModified: r.updated })),
		...products.map((r) => ({ path: `/products/${r.slug}`, lastModified: r.updated })),
		...fabrics.map((r) => ({ path: `/fabrics/${r.slug}`, lastModified: r.updated })),
		...posts.map((r) => ({ path: `/journal/${r.slug}`, lastModified: r.updated })),
	];
	return buildSitemapXml(configs.FRONTEND_URL, entries);
}

export const SitemapServ = { sitemap };
