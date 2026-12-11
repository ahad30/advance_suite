import { vi } from "vitest";
import { jsonResponse } from "./renderWithProviders";

const ok = (data, meta) => ({ success: true, message: null, data, ...(meta ? { meta } : {}) });

export const CATEGORIES = [
	{ slug: "solids", name: "Solids", description: null, image: "http://localhost/solids.webp", productCount: 6 },
	{ slug: "dinner-jackets", name: "Dinner Jackets", description: null, image: null, productCount: 1 },
];

export const COLLECTIONS = [
	{
		slug: "the-wedding-edit",
		name: "The Wedding Edit",
		description: null,
		heroImage: "http://localhost/wed.webp",
		isFeatured: true,
		productCount: 17,
	},
	{ slug: "summer-linen", name: "Summer Linen", description: null, heroImage: null, isFeatured: false, productCount: 7 },
];

const fabric = (slug, name, productCount) => ({
	slug,
	name,
	mill: "Test Mill",
	origin: "Biella, Italy",
	composition: "100% wool",
	weightGsm: 280,
	weave: "Twill",
	season: "All season",
	color: "Navy",
	colorHex: "#1f2a44",
	swatchImage: null,
	description: null,
	careNotes: null,
	productCount,
});

export const FABRICS = [fabric("navy-twill", "Navy Twill", 3), fabric("charcoal-flannel", "Charcoal Flannel", 5)];

export const SETTINGS = {
	currency: "USD",
	freeShippingThreshold: 30000,
	shippingRates: { standard: 1500, express: 3500 },
	announcements: ["First announcement", "Second announcement", "Third announcement"],
};

/** The responses the shell and home page ask for, keyed by path under /api. */
export const DEFAULT_ROUTES = {
	"/categories": ok(CATEGORIES),
	"/collections": ok(COLLECTIONS),
	"/fabrics": ok(FABRICS, { page: 1, limit: 12, total: 2, totalPages: 1, options: { weaves: [], seasons: [] } }),
	"/settings/public": ok(SETTINGS),
};

export const serverError = () => jsonResponse({ success: false, message: "Something went wrong" }, 500);

/**
 * Stubs fetch with per-path answers. A route value is the JSON body, or a function returning a Response.
 * Unlisted paths answer 404, so a test never reaches the network.
 * @param {Record<string, unknown>} [overrides]
 */
export function stubApi(overrides = {}) {
	const routes = { ...DEFAULT_ROUTES, ...overrides };
	const fetchMock = vi.fn(async (/** @type {Request} */ request) => {
		const path = new URL(request.url).pathname.replace(/^\/api/, "");
		const route = routes[path];
		if (route === undefined) return jsonResponse({ success: false, message: `not stubbed: ${path}` }, 404);
		return typeof route === "function" ? route() : jsonResponse(route);
	});
	vi.stubGlobal("fetch", fetchMock);
	return fetchMock;
}
