import apiSlice from "@/features/API/apiSlice";

/** @typedef {{ slug: string, name: string, description: string | null, image: string | null, productCount: number }} Category */

/**
 * @typedef {object} Collection
 * @property {string} slug
 * @property {string} name
 * @property {string | null} description
 * @property {string | null} heroImage
 * @property {boolean} isFeatured
 * @property {number} productCount
 */

/**
 * @typedef {object} Fabric
 * @property {string} slug
 * @property {string} name
 * @property {string} mill
 * @property {string} origin
 * @property {string} composition
 * @property {number} weightGsm
 * @property {string} weave
 * @property {string} season
 * @property {string} color
 * @property {string} colorHex
 * @property {string | null} swatchImage
 * @property {string | null} description
 * @property {string | null} careNotes
 * @property {number} productCount
 */

/**
 * @typedef {object} FabricPage
 * @property {Fabric[]} rows
 * @property {import("@/features/API/apiSlice").PageMeta & { options: { weaves: string[], seasons: string[] } }} meta
 */

/** @template T @param {import("@/features/API/apiSlice").ApiEnvelope<T>} response */
const unwrap = (response) => response.data;

const catalogApi = apiSlice.injectEndpoints({
	endpoints: (builder) => ({
		/** GET /api/categories: active categories in menu order, with live product counts. */
		getCategories: builder.query({ query: () => "/categories", transformResponse: unwrap }),

		/** GET /api/collections: featured first. */
		getCollections: builder.query({ query: () => "/collections", transformResponse: unwrap }),

		/**
		 * GET /api/fabrics: one page of the fabric library.
		 * @returns {FabricPage}
		 */
		getFabrics: builder.query({
			/** @param {{ page?: number, limit?: number } | void} params */
			query: (params) => ({ url: "/fabrics", params: params ?? undefined }),
			/** @param {import("@/features/API/apiSlice").ApiEnvelope<Fabric[]>} response */
			transformResponse: (response) => ({ rows: response.data, meta: response.meta }),
		}),

		/** GET /api/fabrics/:slug */
		getFabric: builder.query({ query: (slug) => `/fabrics/${encodeURIComponent(slug)}`, transformResponse: unwrap }),

		/** GET /api/collections/:slug */
		getCollection: builder.query({ query: (slug) => `/collections/${encodeURIComponent(slug)}`, transformResponse: unwrap }),
	}),
});

export const { useGetCategoriesQuery, useGetCollectionsQuery, useGetFabricsQuery, useGetFabricQuery, useGetCollectionQuery } =
	catalogApi;

/** The fabric page the mega menu and the home showcase share, so both read one cached request. */
export const FABRIC_PREVIEW_PARAMS = { limit: 12 };
