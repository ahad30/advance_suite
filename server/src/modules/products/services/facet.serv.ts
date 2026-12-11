import sequelize from "@libs/db/connection";
import { FITS } from "@utils/shared/constants";
import { QueryTypes } from "sequelize";
import { bySizeOrder } from "../product-card";
import { buildPriceBuckets, withSelected, type FacetOption, type PriceBucket } from "../facet-builder";
import { withoutGroup, type ProductFilters } from "../product-query";
import { productWhere, variantConditions } from "../product-sql";

export interface Facets {
	total: number;
	categories: FacetOption[];
	sizes: FacetOption[];
	colors: FacetOption[];
	fabrics: FacetOption[];
	fits: FacetOption[];
	price: { min: number | null; max: number | null; buckets: PriceBucket[] };
}

const select = <T extends object>(sql: string, replacements: Record<string, unknown>) =>
	sequelize.query<T>(sql, { type: QueryTypes.SELECT, replacements });

/** Options joined to the product's variants (size, colour): the other variant filters move onto that join. */
function variantFacet(filters: ProductFilters, group: "sizes" | "colors") {
	const rest = withoutGroup(filters, group);
	const where = productWhere(rest, { skipVariantFilters: true });
	const vc = variantConditions(rest, "fv");
	const join = ["fv.product_id = p.id", "fv.deleted_at IS NULL", ...vc.parts].join(" AND ");
	const columns =
		group === "sizes"
			? "fv.size AS value, fv.size AS label"
			: "lower(fv.color) AS value, min(fv.color) AS label, min(fv.color_hex) AS hex";
	return select<FacetOption>(
		`SELECT ${columns}, count(DISTINCT p.id)::int AS count
		 FROM products p JOIN product_variants fv ON ${join}
		 WHERE ${where.sql} GROUP BY ${group === "sizes" ? "fv.size" : "lower(fv.color)"}`,
		{ ...where.replacements, ...vc.replacements },
	);
}

/**
 * GET /products/facets. Each group is counted with every filter except its own, so ticking "Solids" still shows
 * how many Evening pieces would appear if Evening were ticked too.
 */
async function facets(filters: ProductFilters): Promise<Facets> {
	const all = productWhere(filters);
	const cat = productWhere(withoutGroup(filters, "categories"));
	const fab = productWhere(withoutGroup(filters, "fabric"));
	const fit = productWhere(withoutGroup(filters, "fits"));
	const price = productWhere(withoutGroup(filters, "price"));

	const [[{ total }], categories, sizes, colors, fabrics, fits, prices] = await Promise.all([
		select<{ total: number }>(`SELECT count(*)::int AS total FROM products p WHERE ${all.sql}`, all.replacements),
		select<FacetOption>(
			`SELECT c.slug AS value, c.name AS label, count(p.id)::int AS count
			 FROM categories c LEFT JOIN products p ON p.category_id = c.id AND ${cat.sql}
			 WHERE c.is_active AND c.deleted_at IS NULL
			 GROUP BY c.id ORDER BY c.sort_order, c.name`,
			cat.replacements,
		),
		variantFacet(filters, "sizes"),
		variantFacet(filters, "colors"),
		select<FacetOption>(
			`SELECT ff.slug AS value, ff.name AS label, count(p.id)::int AS count
			 FROM products p JOIN fabrics ff ON ff.id = p.fabric_id AND ff.deleted_at IS NULL
			 WHERE ${fab.sql} GROUP BY ff.slug, ff.name ORDER BY ff.name`,
			fab.replacements,
		),
		select<{ value: string; count: number }>(
			`SELECT p.fit AS value, count(*)::int AS count FROM products p WHERE ${fit.sql} GROUP BY p.fit`,
			fit.replacements,
		),
		select<{ price: number }>(`SELECT p.base_price AS price FROM products p WHERE ${price.sql}`, price.replacements),
	]);

	const fitCounts = new Map(fits.map((f) => [f.value, f.count]));
	const priceValues = prices.map((r) => r.price);
	return {
		total,
		categories,
		sizes: withSelected(sizes, filters.sizes).sort((a, b) => bySizeOrder(a.value, b.value)),
		colors: withSelected(colors, filters.colors).sort((a, b) => a.label.localeCompare(b.label)),
		fabrics: withSelected(fabrics, filters.fabric ? [filters.fabric] : []),
		fits: FITS.map((f) => ({ value: f.key, label: f.label, count: fitCounts.get(f.key) ?? 0 })),
		price: {
			min: priceValues.length ? Math.min(...priceValues) : null,
			max: priceValues.length ? Math.max(...priceValues) : null,
			buckets: buildPriceBuckets(priceValues),
		},
	};
}

export const FacetServ = { facets };
