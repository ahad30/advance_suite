import { newDraft } from "@/features/Wholesale/quoteSlice";

export const QUOTE_STORAGE_KEY = "as-quote-request";

let localUpdatedAt = 0;

/** When the browser's copy of the request last changed (ms); compared with the server copy on the builder's first load. */
export const getLocalUpdatedAt = () => localUpdatedAt;

/** The request this browser was building, or undefined. Anything unreadable is ignored. */
export function loadQuoteState() {
	try {
		const raw = JSON.parse(window.localStorage.getItem(QUOTE_STORAGE_KEY) ?? "null");
		if (!raw?.draft?.idempotencyKey) return undefined;
		localUpdatedAt = Number(raw.updatedAt) || 0;
		return { draft: { ...newDraft(), ...raw.draft }, receipt: raw.receipt ?? null };
	} catch {
		return undefined;
	}
}

/**
 * Writes the request to localStorage whenever it changes.
 * @param {import("@reduxjs/toolkit").EnhancedStore} store
 */
export function persistQuote(store) {
	let last = store.getState().quote;
	return store.subscribe(() => {
		const current = store.getState().quote;
		if (current === last) return;
		last = current;
		localUpdatedAt = Date.now();
		try {
			window.localStorage.setItem(QUOTE_STORAGE_KEY, JSON.stringify({ ...current, updatedAt: localUpdatedAt }));
		} catch {
			/* storage unavailable: the server draft still keeps the request */
		}
	});
}
