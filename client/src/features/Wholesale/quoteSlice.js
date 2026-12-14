import { createSlice, nanoid } from "@reduxjs/toolkit";

/**
 * @typedef {object} QuoteLine
 * @property {string} id
 * @property {string} categorySlug
 * @property {string} [productSlug]
 * @property {string} [productName]
 * @property {string} [fabricSlug]
 * @property {string} [fabricName]
 * @property {string} [swatchImage]
 * @property {string} [style]
 * @property {Record<string, number>} sizes
 * @property {Record<string, unknown>} [customisation] A Suit Studio design, with its private-label choices
 * @property {"studio" | "product" | "fabric" | "manual" | "scenario"} source
 * @property {string} [notes]
 */

/**
 * @typedef {object} QuoteDraft
 * @property {string} idempotencyKey Sent with the request; kept until it is accepted, so a retry is never stored twice
 * @property {"quote" | "samples"} requestType
 * @property {number} step
 * @property {QuoteLine[]} lines
 * @property {string[]} samples Fabric slugs
 * @property {Record<string, string>} company
 * @property {{ privateLabel: boolean, customPackaging: boolean, samplesFirst: boolean, deadline: string, currency: string, notes: string }} options
 * @property {import("./wholesaleApi").QuoteAttachment[]} attachments
 * @property {boolean} isDemo Set by the guided demonstration so its records can be told apart
 */

const uuid = () =>
	typeof crypto !== "undefined" && "randomUUID" in crypto
		? crypto.randomUUID()
		: "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (c) =>
				(Number(c) ^ (Math.floor(Math.random() * 256) & (15 >> (Number(c) / 4)))).toString(16),
			);

export const EMPTY_COMPANY = {
	company: "",
	contactName: "",
	email: "",
	phone: "",
	businessType: "",
	country: "",
	city: "",
	website: "",
};

/** @returns {QuoteDraft} */
export const newDraft = () => ({
	idempotencyKey: uuid(),
	requestType: "quote",
	step: 0,
	lines: [],
	samples: [],
	company: { ...EMPTY_COMPANY },
	options: { privateLabel: false, customPackaging: false, samplesFirst: false, deadline: "", currency: "USD", notes: "" },
	attachments: [],
	isDemo: false,
});

/** True once the visitor has put anything into the request worth keeping. */
export const hasContent = (/** @type {QuoteDraft} */ d) =>
	d.lines.length > 0 ||
	d.samples.length > 0 ||
	Object.values(d.company).some((v) => v.trim() !== "") ||
	d.attachments.length > 0;

/** @typedef {{ draft: QuoteDraft, receipt: import("./wholesaleApi").InquiryReceipt | null }} QuoteState */

/** @type {QuoteState} */
const initialState = { draft: newDraft(), receipt: null };

/** The quote request being built: shared by the builder, the Suit Studio, product pages and the fabric library. */
const quoteSlice = createSlice({
	name: "quote",
	initialState,
	reducers: {
		/** @param {{ payload: "quote" | "samples" }} action */
		setRequestType(state, action) {
			state.draft.requestType = action.payload;
			state.draft.step = 0;
		},
		/** @param {{ payload: number }} action */
		setStep(state, action) {
			state.draft.step = action.payload;
		},
		addLine: {
			/** @param {Omit<QuoteLine, "id"> & { id?: string }} line */
			prepare: (line) => ({ payload: { id: line.id ?? nanoid(), ...line } }),
			reducer(state, action) {
				state.draft.requestType = "quote";
				state.draft.lines.push({ sizes: {}, ...action.payload });
				state.receipt = null;
			},
		},
		/** @param {{ payload: { id: string, patch: Partial<QuoteLine> } }} action */
		updateLine(state, action) {
			const line = state.draft.lines.find((l) => l.id === action.payload.id);
			if (line) Object.assign(line, action.payload.patch);
		},
		/** @param {{ payload: string }} action */
		removeLine(state, action) {
			state.draft.lines = state.draft.lines.filter((l) => l.id !== action.payload);
		},
		/** @param {{ payload: { id: string, sizes: Record<string, number> } }} action */
		setLineSizes(state, action) {
			const line = state.draft.lines.find((l) => l.id === action.payload.id);
			if (line) line.sizes = Object.fromEntries(Object.entries(action.payload.sizes).filter(([, q]) => q > 0));
		},
		/** @param {{ payload: string }} action */
		toggleSample(state, action) {
			const s = state.draft.samples;
			state.draft.samples = s.includes(action.payload) ? s.filter((x) => x !== action.payload) : [...s, action.payload];
			state.receipt = null;
		},
		/** @param {{ payload: { name: string, value: string } }} action */
		setCompanyField(state, action) {
			state.draft.company[action.payload.name] = action.payload.value;
		},
		/** @param {{ payload: { name: string, value: string | boolean } }} action */
		setOption(state, action) {
			state.draft.options[action.payload.name] = action.payload.value;
		},
		/** @param {{ payload: import("./wholesaleApi").QuoteAttachment }} action */
		addAttachment(state, action) {
			state.draft.attachments.push(action.payload);
		},
		/** @param {{ payload: string }} action */
		removeAttachment(state, action) {
			state.draft.attachments = state.draft.attachments.filter((a) => a.id !== action.payload);
		},
		/** A newer copy from the server, or a scenario: replaces the whole request. @param {{ payload: QuoteDraft }} action */
		replaceDraft(state, action) {
			state.draft = { ...newDraft(), ...action.payload };
			state.receipt = null;
		},
		/** Starts over with a new request key; the guided demo calls this so every run creates a fresh record. */
		startNewDraft: {
			prepare: (/** @type {Partial<QuoteDraft> | undefined} */ seed) => ({ payload: { ...newDraft(), ...(seed ?? {}) } }),
			reducer(state, action) {
				state.draft = action.payload;
				state.receipt = null;
			},
		},
		/** The server stored the request: keep its receipt, and give the next request a new key. */
		submitted: {
			prepare: (receipt) => ({ payload: { receipt, next: newDraft() } }),
			reducer(state, action) {
				state.receipt = action.payload.receipt;
				state.draft = action.payload.next;
			},
		},
		dismissReceipt(state) {
			state.receipt = null;
		},
	},
});

export const {
	setRequestType,
	setStep,
	addLine,
	updateLine,
	removeLine,
	setLineSizes,
	toggleSample,
	setCompanyField,
	setOption,
	addAttachment,
	removeAttachment,
	replaceDraft,
	startNewDraft,
	submitted,
	dismissReceipt,
} = quoteSlice.actions;

/** @param {{ quote: QuoteState }} state */
export const selectDraft = (state) => state.quote.draft;
/** @param {{ quote: QuoteState }} state */
export const selectReceipt = (state) => state.quote.receipt;

export default quoteSlice;
