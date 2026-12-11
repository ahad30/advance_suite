import apiSlice from "@/features/API/apiSlice";

/** @typedef {{ status: "ok", app: string, env: string, database: "connected", time: string }} HealthReport */

const systemApi = apiSlice.injectEndpoints({
	endpoints: (builder) => ({
		/**
		 * GET /api/health: confirms the API and its database are reachable.
		 * The envelope is unwrapped, so components receive the HealthReport itself.
		 */
		getHealth: builder.query({
			query: () => "/health",
			/** @param {import("@/features/API/apiSlice").ApiEnvelope<HealthReport>} response */
			transformResponse: (response) => response.data,
		}),
	}),
});

export const { useGetHealthQuery } = systemApi;
