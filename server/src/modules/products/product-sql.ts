import { prefixTsQuery, type ProductFilters } from "./product-query";

export type Replacements = Record<string, unknown>;

export interface SqlCondition {
	sql: string;
	replacements: Replacements;
}

//? measured on the seed: real typos score 0.43+ ("chacol" vs "Charcoal"), unrelated words up to 0.375 ("zz test" vs "Forest")
export const FUZZY_THRESHOLD = 0.4;

export const ACTIVE_PRODUCT = "p.status = 'active' AND p.deleted_at IS NULL";

/**
 * Matches products by full text (prefix-aware). Only when no live product matches the words at all does it fall back
 * to a fuzzy title match, so "flannel" returns flannel pieces and "chacol" still finds Charcoal.
 */
export function searchCondition(q: string, alias = "p"): SqlCondition {
	const tsq = prefixTsQuery(q);
	const fuzzy = `word_similarity(:q, ${alias}.title) > ${FUZZY_THRESHOLD}`;
	if (!tsq) return { sql: fuzzy, replacements: { q } };
	const fts = (a: string) => `${a}.search_vector @@ to_tsquery('english', :tsq)`;
	const noTextMatch = `NOT EXISTS (SELECT 1 FROM products s WHERE s.status = 'active' AND s.deleted_at IS NULL AND ${fts("s")})`;
	return { sql: `(${fts(alias)} OR (${noTextMatch} AND ${fuzzy}))`, replacements: { q, tsq } };
}

export interface WhereOptions {
	//? the facet joins variants itself, so the variant filters move onto that join instead of an EXISTS
	skipVariantFilters?: boolean;
}

/**
 * The WHERE clause for products (alias `p`) matching the filters. Every value is a named replacement, never spliced into the SQL.
 * Size, colour and stock are checked on the same variant, so "40R in stock" means the 40R itself is in stock.
 */
export function productWhere(f: ProductFilters, opts: WhereOptions = {}): SqlCondition {
	const parts: string[] = [ACTIVE_PRODUCT];
	const replacements: Replacements = {};

	if (f.categories.length) {
		parts.push(
			"p.category_id IN (SELECT c.id FROM categories c WHERE c.slug IN (:categories) AND c.is_active AND c.deleted_at IS NULL)",
		);
		replacements.categories = f.categories;
	}
	if (f.collection) {
		parts.push(
			`EXISTS (SELECT 1 FROM product_collections pc JOIN collections col ON col.id = pc.collection_id
				WHERE pc.product_id = p.id AND col.slug = :collection AND col.deleted_at IS NULL)`,
		);
		replacements.collection = f.collection;
	}
	if (f.fabric) {
		parts.push("p.fabric_id IN (SELECT fa.id FROM fabrics fa WHERE fa.slug = :fabric AND fa.deleted_at IS NULL)");
		replacements.fabric = f.fabric;
	}
	if (f.fits.length) {
		parts.push("p.fit IN (:fits)");
		replacements.fits = f.fits;
	}
	if (f.minPrice !== null) {
		parts.push("p.base_price >= :minPrice");
		replacements.minPrice = f.minPrice;
	}
	if (f.maxPrice !== null) {
		parts.push("p.base_price <= :maxPrice");
		replacements.maxPrice = f.maxPrice;
	}
	if (f.isNew) parts.push("p.is_new");
	if (f.q) {
		const s = searchCondition(f.q);
		parts.push(s.sql);
		Object.assign(replacements, s.replacements);
	}
	if (!opts.skipVariantFilters) {
		const v = variantConditions(f, "v");
		if (v.parts.length) {
			parts.push(`EXISTS (SELECT 1 FROM product_variants v WHERE v.product_id = p.id AND ${v.parts.join(" AND ")})`);
			Object.assign(replacements, v.replacements);
		}
	}
	return { sql: parts.join(" AND "), replacements };
}

/** Variant-level filters (alias given); returns no parts when none of size, colour or in-stock is set. */
export function variantConditions(f: ProductFilters, alias: string): { parts: string[]; replacements: Replacements } {
	const parts: string[] = [];
	const replacements: Replacements = {};
	if (f.sizes.length) {
		parts.push(`${alias}.size IN (:sizes)`);
		replacements.sizes = f.sizes;
	}
	if (f.colors.length) {
		parts.push(`lower(${alias}.color) IN (:colors)`);
		replacements.colors = f.colors;
	}
	if (f.inStock) parts.push(`${alias}.stock > 0`);
	if (parts.length) parts.unshift(`${alias}.deleted_at IS NULL`);
	return { parts, replacements };
}

/** ORDER BY for the list; every order ends on p.id so pages never repeat or skip a product. */
export function productOrder(f: ProductFilters): string {
	switch (f.sort) {
		case "price_asc":
			return "p.base_price ASC, p.id ASC";
		case "price_desc":
			return "p.base_price DESC, p.id ASC";
		case "rating":
			return "p.rating_avg DESC, p.rating_count DESC, p.id ASC";
		case "popular":
			return "p.popularity DESC, p.id ASC";
		case "newest":
			return "p.created_at DESC, p.id ASC";
		case null:
			if (!f.q) return "p.created_at DESC, p.id ASC";
			return prefixTsQuery(f.q)
				? "ts_rank(p.search_vector, to_tsquery('english', :tsq)) DESC, word_similarity(:q, p.title) DESC, p.id ASC"
				: "word_similarity(:q, p.title) DESC, p.id ASC";
	}
}
