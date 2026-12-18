import apiSlice from "@/features/API/apiSlice";

const unwrap = (response) => response.data;

/** @typedef {"visitor" | "owner" | "wholesale" | "retail"} DemoRole */

const demoApi = apiSlice.injectEndpoints({
	endpoints: (builder) => ({
		/** GET /api/demo/role: answers 404 when the server runs without DEMO_MODE, which hides the switch. */
		getDemoRole: builder.query({ query: () => "/demo/role", transformResponse: unwrap, providesTags: ["DemoRole"] }),

		/** PUT /api/demo/role: a signed cookie; switching drops every cached owner screen. */
		setDemoRole: builder.mutation({
			query: (role) => ({ url: "/demo/role", method: "PUT", body: { role } }),
			transformResponse: unwrap,
			invalidatesTags: ["DemoRole", "OwnerInquiry", "OwnerOverview"],
		}),
	}),
});

export const { useGetDemoRoleQuery, useSetDemoRoleMutation } = demoApi;
