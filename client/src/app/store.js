import { configureStore } from "@reduxjs/toolkit";
import { setupListeners } from "@reduxjs/toolkit/query";
import apiSlice from "@/features/API/apiSlice";
import uiSlice from "@/features/UI/uiSlice";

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
		},
		middleware: (getDefault) => getDefault().concat(apiSlice.middleware),
		preloadedState,
	});
	setupListeners(store.dispatch);
	return store;
}

export const store = makeStore();

/** @typedef {ReturnType<typeof makeStore>} AppStore */
/** @typedef {ReturnType<AppStore["getState"]>} RootState */
