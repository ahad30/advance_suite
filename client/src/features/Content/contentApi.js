import apiSlice from "@/features/API/apiSlice";

/**
 * @typedef {object} PublicSettings
 * @property {string} currency
 * @property {number} freeShippingThreshold cents
 * @property {{ standard: number, express: number }} shippingRates cents
 * @property {string[]} announcements
 */

/**
 * @typedef {object} JournalCard
 * @property {string} slug
 * @property {string} title
 * @property {string} excerpt
 * @property {string | null} coverImage absolute URL
 * @property {string[]} tags
 * @property {string} author
 * @property {number} readingMinutes
 * @property {string} publishedAt ISO date
 */

/** @typedef {JournalCard & { body: string }} JournalArticle body is Markdown */

const contentApi = apiSlice.injectEndpoints({
	endpoints: (builder) => ({
		/** GET /api/settings/public: what the storefront shows about shipping and announcements. */
		getPublicSettings: builder.query({
			query: () => "/settings/public",
			/** @param {import("@/features/API/apiSlice").ApiEnvelope<PublicSettings>} response */
			transformResponse: (response) => response.data,
		}),
		/** GET /api/journal: published posts, newest first. */
		getJournal: builder.query({
			/** @param {{ page?: number, limit?: number } | void} params */
			query: (params) => ({ url: "/journal", params: params ?? undefined }),
			/** @param {import("@/features/API/apiSlice").ApiEnvelope<JournalCard[]>} response */
			transformResponse: (response) => ({ rows: response.data, meta: response.meta }),
		}),
		/** GET /api/journal/:slug: one post with its Markdown body. */
		getJournalPost: builder.query({
			/** @param {string} slug */
			query: (slug) => `/journal/${encodeURIComponent(slug)}`,
			/** @param {import("@/features/API/apiSlice").ApiEnvelope<JournalArticle>} response */
			transformResponse: (response) => response.data,
		}),
		/** POST /api/newsletter: the same answer whether the address is new or already listed. */
		subscribeNewsletter: builder.mutation({
			/** @param {{ email: string, source?: "home" | "journal" }} body */
			query: (body) => ({ url: "/newsletter", method: "POST", body }),
		}),
	}),
});

export const { useGetPublicSettingsQuery, useGetJournalQuery, useGetJournalPostQuery, useSubscribeNewsletterMutation } =
	contentApi;
