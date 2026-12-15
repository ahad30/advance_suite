import apiSlice from "@/features/API/apiSlice";

/** @typedef {"in_stock" | "low_stock" | "sold_out"} Availability */

/**
 * @typedef {object} ProductImage
 * @property {string} url
 * @property {string} alt
 * @property {string} type
 * @property {number | null} width
 * @property {number | null} height
 * @property {string | null} blurDataUrl
 */

/**
 * A product as the list returns it.
 * @typedef {object} ProductSummary
 * @property {string} id
 * @property {string} slug
 * @property {string} title
 * @property {{ slug: string, name: string }} category
 * @property {string} fit
 * @property {number} price Minor units
 * @property {number | null} compareAtPrice
 * @property {string} currency
 * @property {boolean} isNew
 * @property {boolean} isOnSale
 * @property {{ avg: number, count: number }} rating
 * @property {ProductImage[]} images
 * @property {{ name: string, hex: string }[]} swatches
 * @property {{ size: string, availability: Availability }[]} sizes
 * @property {Availability} availability
 * @property {string[]} badges
 */

/** @typedef {{ value: string, label: string, count: number, hex?: string }} FacetOption */

/**
 * @typedef {object} Facets
 * @property {number} total
 * @property {FacetOption[]} categories
 * @property {FacetOption[]} sizes
 * @property {FacetOption[]} colors
 * @property {FacetOption[]} fabrics
 * @property {FacetOption[]} fits
 */

/** Drops empty values so the URL and the cache key only carry filters that are set. */
const compact = (params) =>
	Object.fromEntries(Object.entries(params ?? {}).filter(([, v]) => v !== undefined && v !== null && v !== ""));

const productsApi = apiSlice.injectEndpoints({
	endpoints: (builder) => ({
		/** GET /api/products: one page, filtered and sorted. @returns {{ rows: ProductSummary[], meta: import("@/features/API/apiSlice").PageMeta }} */
		getProducts: builder.query({
			query: (params) => ({ url: "/products", params: compact(params) }),
			transformResponse: (response) => ({ rows: response.data, meta: response.meta }),
			providesTags: ["Product"],
		}),

		/** GET /api/products/facets: counts for each filter, given the other filters. @returns {Facets} */
		getProductFacets: builder.query({
			query: (params) => ({ url: "/products/facets", params: compact(params) }),
			transformResponse: (response) => response.data,
		}),

		/** GET /api/products/:slug */
		getProduct: builder.query({
			query: (slug) => `/products/${encodeURIComponent(slug)}`,
			transformResponse: (response) => response.data,
			providesTags: (_r, _e, slug) => [{ type: "Product", id: slug }],
		}),

		/**
		 * Several products by slug, fetched together; a piece that cannot be loaded comes back as null.
		 * @returns {((ProductSummary & { shortDescription: string, fabric: { name: string, composition: string } | null }) | null)[]}
		 */
		getProductsBySlug: builder.query({
			async queryFn(slugs, _api, _extra, baseQuery) {
				const results = await Promise.all(slugs.map((slug) => baseQuery(`/products/${encodeURIComponent(slug)}`)));
				if (results.every((r) => r.error)) return { error: results[0].error };
				return { data: results.map((r) => r.data?.data ?? null) };
			},
		}),

		/** GET /api/products/:slug/related */
		getRelatedProducts: builder.query({
			query: (slug) => `/products/${encodeURIComponent(slug)}/related`,
			transformResponse: (response) => response.data,
		}),
	}),
});

export const {
	useGetProductsQuery,
	useGetProductFacetsQuery,
	useGetProductQuery,
	useGetProductsBySlugQuery,
	useGetRelatedProductsQuery,
} = productsApi;
