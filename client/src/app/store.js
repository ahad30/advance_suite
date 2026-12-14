import { configureStore } from "@reduxjs/toolkit";
import { setupListeners } from "@reduxjs/toolkit/query";
import apiSlice from "@/features/API/apiSlice";
import uiSlice from "@/features/UI/uiSlice";
import { loadQuoteState, persistQuote } from "@/features/Wholesale/quotePersistence";
import quoteSlice from "@/features/Wholesale/quoteSlice";

/**
 * Builds the Redux store. A factory rather than a singleton so tests get a fresh store each time.
 * The cart drawer, search overlay and localStorage persistence are added in milestone (e).
 * @param {object} [preloadedState]
 */
export function makeStore(preloadedState) {
	const store = configureStore({
		reducer: {
			[apiSlice.reducerPath]: apiSlice.reducer,
			[uiSlice.name]: uiSlice.reducer,
			[quoteSlice.name]: quoteSlice.reducer,
		},
		middleware: (getDefault) => getDefault().concat(apiSlice.middleware),
		preloadedState,
	});
	setupListeners(store.dispatch);
	return store;
}

const savedQuote = typeof window === "undefined" ? undefined : loadQuoteState();
export const store = makeStore(savedQuote ? { quote: savedQuote } : undefined);
if (typeof window !== "undefined") persistQuote(store);

/** @typedef {ReturnType<typeof makeStore>} AppStore */
/** @typedef {ReturnType<AppStore["getState"]>} RootState */
