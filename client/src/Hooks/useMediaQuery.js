import { useSyncExternalStore } from "react";

/**
 * Whether a CSS media query matches, kept live as the window changes.
 * @param {string} query e.g. "(min-width: 1024px)" or "(prefers-reduced-motion: reduce)"
 * @returns {boolean}
 */
export default function useMediaQuery(query) {
	return useSyncExternalStore(
		(onChange) => {
			const mql = window.matchMedia(query);
			mql.addEventListener("change", onChange);
			return () => mql.removeEventListener("change", onChange);
		},
		() => window.matchMedia(query).matches,
		() => false,
	);
}

export const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
