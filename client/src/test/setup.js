import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

//* jsdom has no layout engine; these stand-ins give Radix and Motion the browser APIs they expect.

/** Tests flip this to emulate prefers-reduced-motion. */
globalThis.__reducedMotion = false;

window.matchMedia = (query) => ({
	matches: query.includes("prefers-reduced-motion") ? globalThis.__reducedMotion : false,
	media: query,
	onchange: null,
	addEventListener: () => {},
	removeEventListener: () => {},
	addListener: () => {},
	removeListener: () => {},
	dispatchEvent: () => false,
});

class NoopObserver {
	observe() {}
	unobserve() {}
	disconnect() {}
	takeRecords() {
		return [];
	}
}
window.IntersectionObserver = NoopObserver;
window.ResizeObserver = NoopObserver;
window.scrollTo = vi.fn();
Element.prototype.scrollIntoView = vi.fn();
Element.prototype.hasPointerCapture = () => false;
Element.prototype.releasePointerCapture = () => {};

afterEach(() => {
	cleanup();
	globalThis.__reducedMotion = false;
	window.localStorage.clear();
});
