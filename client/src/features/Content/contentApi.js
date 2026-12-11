import apiSlice from "@/features/API/apiSlice";

/**
 * @typedef {object} PublicSettings
 * @property {string} currency
 * @property {number} freeShippingThreshold cents
 * @property {{ standard: number, express: number }} shippingRates cents
 * @property {string[]} announcements
 */

const contentApi = apiSlice.injectEndpoints({
	endpoints: (builder) => ({
		/** GET /api/settings/public: what the storefront shows about shipping and announcements. */
		getPublicSettings: builder.query({
			query: () => "/settings/public",
			/** @param {import("@/features/API/apiSlice").ApiEnvelope<PublicSettings>} response */
			transformResponse: (response) => response.data,
		}),
	}),
});

export const { useGetPublicSettingsQuery } = contentApi;
