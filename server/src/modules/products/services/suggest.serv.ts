import sequelize from "@libs/db/connection";
import { storage } from "@libs/storage/storage";
import { MIN_SEARCH_LENGTH } from "@utils/shared/constants";
import { validate } from "@utils/validation/validate";
import { QueryTypes } from "sequelize";
import { z } from "zod";
import { prefixTsQuery } from "../product-query";
import { ACTIVE_PRODUCT, FUZZY_THRESHOLD, searchCondition } from "../product-sql";

export interface Suggestions {
	products: { slug: string; title: string; price: number; currency: string; image: string | null; category: string | null }[];
	categories: { slug: string; name: string }[];
	fabrics: { slug: string; name: string; colorHex: string }[];
}

const suggestQuerySchema = z.object({
	q: z
		.string({ error: "Type something to search" })
		.trim()
		.min(MIN_SEARCH_LENGTH, `Search needs at least ${MIN_SEARCH_LENGTH} characters`)
		.max(100, "Search is too long"),
});

export const parseSuggestQuery = (query: Record<string, unknown>) => validate(suggestQuerySchema, query).q;

/** Name matches for small lookup tables: a word prefix first, then the closest fuzzy match. */
const nameMatch = (alias: string) =>
	`(${alias}.name ILIKE :like OR ${alias}.name ILIKE :wordLike OR word_similarity(:q, ${alias}.name) > ${FUZZY_THRESHOLD})`;

/** GET /search/suggest: the search box dropdown. Full-text first, fuzzy title matching when the shopper mistypes. */
async function suggest(q: string): Promise<Suggestions> {
	const search = searchCondition(q);
	const escaped = q.replace(/[\\%_]/g, (c) => `\\${c}`);
	const replacements = { ...search.replacements, like: `${escaped}%`, wordLike: `% ${escaped}%` };
	const rank = prefixTsQuery(q)
		? "ts_rank(p.search_vector, to_tsquery('english', :tsq)) DESC, word_similarity(:q, p.title) DESC"
		: "word_similarity(:q, p.title) DESC";

	const [products, categories, fabrics] = await Promise.all([
		sequelize.query<{
			slug: string;
			title: string;
			price: number;
			currency: string;
			image: string | null;
			category: string | null;
		}>(
			`SELECT p.slug, p.title, p.base_price AS price, p.currency, c.name AS category,
				(SELECT i.url FROM product_images i WHERE i.product_id = p.id ORDER BY i.position LIMIT 1) AS image
			 FROM products p LEFT JOIN categories c ON c.id = p.category_id
			 WHERE ${ACTIVE_PRODUCT} AND ${search.sql}
			 ORDER BY ${rank}, p.popularity DESC, p.id
			 LIMIT 6`,
			{ type: QueryTypes.SELECT, replacements },
		),
		sequelize.query<{ slug: string; name: string }>(
			`SELECT c.slug, c.name FROM categories c
			 WHERE c.is_active AND c.deleted_at IS NULL AND ${nameMatch("c")}
			 ORDER BY word_similarity(:q, c.name) DESC, c.sort_order LIMIT 3`,
			{ type: QueryTypes.SELECT, replacements },
		),
		sequelize.query<{ slug: string; name: string; colorHex: string }>(
			`SELECT f.slug, f.name, f.color_hex AS "colorHex" FROM fabrics f
			 WHERE f.deleted_at IS NULL AND ${nameMatch("f")}
			 ORDER BY word_similarity(:q, f.name) DESC, f.name LIMIT 3`,
			{ type: QueryTypes.SELECT, replacements },
		),
	]);

	return {
		products: products.map((p) => ({ ...p, image: p.image ? storage.url(p.image) : null })),
		categories,
		fabrics,
	};
}

export const SuggestServ = { suggest };
