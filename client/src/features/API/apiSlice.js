import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

/**
 * The API wraps every response as { success, message, data, meta? }.
 * @template T
 * @typedef {{ success: true, message: string | null, data: T, meta?: PageMeta }} ApiEnvelope
 */

/** @typedef {{ page: number, limit: number, total: number, totalPages: number }} PageMeta */

/** @typedef {{ success: false, message: string, errors?: Record<string, string[]>, details?: unknown }} ApiErrorBody */

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api";

export const TAG_TYPES = /** @type {const} */ ([
	"Product",
	"Cart",
	"Wishlist",
	"Order",
	"Review",
	"DemoRole",
	"OwnerInquiry",
	"OwnerOverview",
]);

/**
 * The one RTK Query API. Each area adds its endpoints with `apiSlice.injectEndpoints` in features/<Area>/.
 * `credentials: "include"` sends the httpOnly guest cookie that identifies the cart and wishlist.
 */
const apiSlice = createApi({
	reducerPath: "api",
	baseQuery: fetchBaseQuery({ baseUrl: API_BASE_URL, credentials: "include" }),
	tagTypes: TAG_TYPES,
	endpoints: () => ({}),
});

export default apiSlice;
