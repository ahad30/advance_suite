import { createSlice, nanoid } from "@reduxjs/toolkit";

/** @typedef {"neutral" | "success" | "danger"} ToastTone */

/**
 * @typedef {object} Toast
 * @property {string} id
 * @property {string} title
 * @property {string} [description]
 * @property {ToastTone} tone
 */

/**
 * @typedef {object} UiState
 * @property {Toast[]} toasts Shown oldest first by the Toaster
 * @property {boolean} mobileMenuOpen
 */

/** @type {UiState} */
const initialState = { toasts: [], mobileMenuOpen: false };

const MAX_TOASTS = 3;

/** Site-wide UI state: toasts and the mobile menu. The cart drawer and search overlay join in milestone (e). */
const uiSlice = createSlice({
	name: "ui",
	initialState,
	reducers: {
		showToast: {
			/** @param {{ title: string, description?: string, tone?: ToastTone }} toast */
			prepare: ({ title, description, tone = "neutral" }) => ({ payload: { id: nanoid(), title, description, tone } }),
			reducer: (state, action) => {
				state.toasts.push(action.payload);
				if (state.toasts.length > MAX_TOASTS) state.toasts.shift();
			},
		},
		dismissToast: (state, action) => {
			state.toasts = state.toasts.filter((t) => t.id !== action.payload);
		},
		setMobileMenuOpen: (state, action) => {
			state.mobileMenuOpen = action.payload;
		},
	},
});

export const { showToast, dismissToast, setMobileMenuOpen } = uiSlice.actions;
export default uiSlice;

/** @param {import("@/app/store").RootState} state */
export const selectToasts = (state) => state.ui.toasts;
/** @param {import("@/app/store").RootState} state */
export const selectMobileMenuOpen = (state) => state.ui.mobileMenuOpen;
