import apiSlice from "@/features/API/apiSlice";

const unwrap = (response) => response.data;
const ref = (reference) => encodeURIComponent(reference);

/** Every change to an inquiry or its quotations refreshes the board, the overview and that inquiry. */
const touched = (reference) => [{ type: "OwnerInquiry", id: reference }, { type: "OwnerInquiry", id: "LIST" }, "OwnerOverview"];

const ownerApi = apiSlice.injectEndpoints({
	endpoints: (builder) => ({
		getOwnerOverview: builder.query({
			query: () => "/owner/overview",
			transformResponse: unwrap,
			providesTags: ["OwnerOverview"],
		}),

		getOwnerInquiries: builder.query({
			query: (params = {}) => ({ url: "/owner/inquiries", params }),
			transformResponse: unwrap,
			providesTags: [{ type: "OwnerInquiry", id: "LIST" }],
		}),

		getOwnerInquiry: builder.query({
			query: (reference) => `/owner/inquiries/${ref(reference)}`,
			transformResponse: unwrap,
			providesTags: (_r, _e, reference) => [{ type: "OwnerInquiry", id: reference }],
		}),

		moveInquiry: builder.mutation({
			query: ({ reference, status, note }) => ({
				url: `/owner/inquiries/${ref(reference)}/status`,
				method: "PATCH",
				body: { status, note },
			}),
			transformResponse: unwrap,
			invalidatesTags: (_r, _e, { reference }) => touched(reference),
		}),

		addInquiryNote: builder.mutation({
			query: ({ reference, note }) => ({ url: `/owner/inquiries/${ref(reference)}/notes`, method: "POST", body: { note } }),
			transformResponse: unwrap,
			invalidatesTags: (_r, _e, { reference }) => [{ type: "OwnerInquiry", id: reference }],
		}),

		setInquiryFollowUp: builder.mutation({
			query: ({ reference, date }) => ({
				url: `/owner/inquiries/${ref(reference)}/follow-up`,
				method: "PUT",
				body: { date },
			}),
			transformResponse: unwrap,
			invalidatesTags: (_r, _e, { reference }) => touched(reference),
		}),

		getQuotation: builder.query({
			query: (id) => `/owner/quotations/${encodeURIComponent(id)}`,
			transformResponse: unwrap,
			providesTags: (_r, _e, id) => [{ type: "OwnerInquiry", id: `Q-${id}` }],
		}),

		/** POST a new draft revision, or PUT to save one: a draft is edited in place, a sent one starts the next revision. */
		saveQuotation: builder.mutation({
			query: ({ reference, id, body }) =>
				id
					? { url: `/owner/quotations/${encodeURIComponent(id)}`, method: "PUT", body }
					: { url: `/owner/inquiries/${ref(reference)}/quotations`, method: "POST", body },
			transformResponse: unwrap,
			invalidatesTags: (_r, _e, { reference, id }) => [...touched(reference), { type: "OwnerInquiry", id: `Q-${id}` }],
		}),

		/** Simulated: the server marks it sent and records the event; no email or message leaves the app. */
		sendQuotation: builder.mutation({
			query: ({ id }) => ({ url: `/owner/quotations/${encodeURIComponent(id)}/send`, method: "POST" }),
			transformResponse: unwrap,
			invalidatesTags: (_r, _e, { reference, id }) => [...touched(reference), { type: "OwnerInquiry", id: `Q-${id}` }],
		}),
	}),
});

export const {
	useGetOwnerOverviewQuery,
	useGetOwnerInquiriesQuery,
	useGetOwnerInquiryQuery,
	useMoveInquiryMutation,
	useAddInquiryNoteMutation,
	useSetInquiryFollowUpMutation,
	useGetQuotationQuery,
	useSaveQuotationMutation,
	useSendQuotationMutation,
} = ownerApi;

/** The attachment link the owner downloads through the API (the files are never public). */
export const attachmentUrl = (base, id) => `${base}/owner/attachments/${encodeURIComponent(id)}`;
