//* The catalogue's filters live in the URL, so every filtered view can be shared, bookmarked and reloaded.

export const PRODUCTS_PER_PAGE = 24;

/** Filters that take several comma-separated values. */
export const LIST_FILTERS = /** @type {const} */ (["category", "size", "fit", "color"]);

/** Every filter the URL may carry (page and sort are not filters). */
export const FILTER_KEYS = /** @type {const} */ ([...LIST_FILTERS, "fabric", "isNew", "q"]);

/**
 * The values of a comma-separated filter.
 * @param {URLSearchParams} params
 * @param {string} key
 */
export const listParam = (params, key) => (params.get(key) ?? "").split(",").filter(Boolean);

/**
 * A copy of the params with one value of a list filter switched on or off; any filter change returns to page 1.
 * @param {URLSearchParams} params
 * @param {string} key
 * @param {string} value
 */
export function toggleListParam(params, key, value) {
	const values = new Set(listParam(params, key));
	if (values.has(value)) values.delete(value);
	else values.add(value);
	return withParam(params, key, [...values].join(","));
}

/**
 * A copy of the params with one key set (or removed when empty), back on page 1.
 * @param {URLSearchParams} params
 * @param {string} key
 * @param {string | null} value
 */
export function withParam(params, key, value) {
	const next = new URLSearchParams(params);
	if (value) next.set(key, value);
	else next.delete(key);
	next.delete("page");
	return next;
}

/**
 * The params with every filter removed, keeping only the sort order.
 * @param {URLSearchParams} params
 */
export function clearFilters(params) {
	const next = new URLSearchParams();
	const sort = params.get("sort");
	if (sort) next.set("sort", sort);
	return next;
}

/**
 * How many filter values are set, for the "Filters (3)" button.
 * @param {URLSearchParams} params
 */
export const activeFilterCount = (params) =>
	LIST_FILTERS.reduce((n, key) => n + listParam(params, key).length, 0) +
	(params.get("fabric") ? 1 : 0) +
	(params.get("isNew") ? 1 : 0);

/**
 * The query for the products API: URL filters plus any fixed by the route (a category or collection page).
 * @param {URLSearchParams} params
 * @param {Record<string, string>} [fixed]
 */
export function productQuery(params, fixed = {}) {
	const page = Number.parseInt(params.get("page") ?? "1", 10);
	/** @type {Record<string, string | number>} */
	const query = { limit: PRODUCTS_PER_PAGE, page: Number.isFinite(page) && page > 0 ? page : 1 };
	for (const key of FILTER_KEYS) {
		const value = params.get(key);
		if (value) query[key] = value;
	}
	const sort = params.get("sort");
	if (sort) query.sort = sort;
	return { ...query, ...fixed };
}

/**
 * The query for the facet counts: the same filters, without paging or sort.
 * @param {ReturnType<typeof productQuery>} query
 */
export function facetQuery(query) {
	const { page: _page, limit: _limit, sort: _sort, ...rest } = query;
	return rest;
}
