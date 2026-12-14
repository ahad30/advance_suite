import apiSlice from "@/features/API/apiSlice";

const unwrap = (response) => response.data;

/**
 * @typedef {object} InquiryReceipt
 * @property {string} reference e.g. AS-Q-2612-0001
 * @property {"quote" | "samples"} requestType
 * @property {number} totalPieces
 * @property {number} lineCount
 * @property {number} sampleCount
 * @property {number} attachmentCount
 * @property {string} submittedAt
 * @property {boolean} duplicate True when the same request had already been received
 */

/** @typedef {{ id: string, name: string, type: string, size: number }} QuoteAttachment */

const wholesaleApi = apiSlice.injectEndpoints({
	endpoints: (builder) => ({
		/** GET /api/wholesale/rules: demo minimums, studio pricing and volume tiers, all from `settings`. */
		getWholesaleRules: builder.query({ query: () => "/wholesale/rules", transformResponse: unwrap, keepUnusedDataFor: 600 }),

		/** GET /api/wholesale/draft: this browser's saved request, or null. */
		getQuoteDraft: builder.query({ query: () => "/wholesale/draft", transformResponse: unwrap, keepUnusedDataFor: 0 }),

		/** PUT /api/wholesale/draft: the first save gives the browser its signed guest cookie. */
		saveQuoteDraft: builder.mutation({
			query: (payload) => ({ url: "/wholesale/draft", method: "PUT", body: { payload } }),
			transformResponse: unwrap,
		}),

		discardQuoteDraft: builder.mutation({ query: () => ({ url: "/wholesale/draft", method: "DELETE" }) }),

		/** POST /api/wholesale/attachments: one PDF, PNG or JPEG, checked by content on the server. */
		uploadQuoteAttachment: builder.mutation({
			/** @param {File} file */
			query: (file) => {
				const body = new FormData();
				body.append("file", file);
				return { url: "/wholesale/attachments", method: "POST", body };
			},
			transformResponse: unwrap,
		}),

		removeQuoteAttachment: builder.mutation({
			query: (id) => ({ url: `/wholesale/attachments/${encodeURIComponent(id)}`, method: "DELETE" }),
		}),

		/** POST /api/wholesale/inquiries: idempotent; resending the same request key returns the first receipt. */
		submitInquiry: builder.mutation({
			query: (body) => ({ url: "/wholesale/inquiries", method: "POST", body }),
			transformResponse: unwrap,
		}),
	}),
});

export const {
	useGetWholesaleRulesQuery,
	useGetQuoteDraftQuery,
	useSaveQuoteDraftMutation,
	useDiscardQuoteDraftMutation,
	useUploadQuoteAttachmentMutation,
	useRemoveQuoteAttachmentMutation,
	useSubmitInquiryMutation,
} = wholesaleApi;
