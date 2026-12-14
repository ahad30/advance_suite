import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Route, Routes } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderWithProviders } from "@/test/renderWithProviders";
import { stubApi } from "@/test/stubApi";
import Products from "./Products";

afterEach(() => vi.unstubAllGlobals());

const ok = (data, meta) => ({ success: true, message: null, data, ...(meta ? { meta } : {}) });

const productSummary = (slug, overrides = {}) => ({
	id: `id-${slug}`,
	slug,
	title: slug.replace(/-/g, " "),
	category: { slug: "solids", name: "Solids" },
	fit: "regular",
	price: 52500,
	compareAtPrice: null,
	currency: "USD",
	isNew: false,
	isOnSale: false,
	rating: { avg: 0, count: 0 },
	images: [],
	swatches: [{ name: "Navy", hex: "#1F2A44" }],
	sizes: [{ size: "40R", availability: "in_stock" }],
	availability: "in_stock",
	badges: [],
	...overrides,
});

const FACETS = {
	total: 2,
	categories: [{ value: "solids", label: "Solids", count: 2 }],
	sizes: [
		{ value: "42R", label: "42R", count: 1 },
		{ value: "40R", label: "40R", count: 2 },
	],
	colors: [{ value: "navy", label: "Navy", hex: "#1F2A44", count: 2 }],
	fabrics: [],
	fits: [{ value: "regular", label: "Regular", count: 2 }],
};

const routes = (
	rows = [productSummary("navy-blazer"), productSummary("grey-suit", { isOnSale: true, compareAtPrice: 60000 })],
) => ({
	"/products": ok(rows, { page: 1, limit: 24, total: rows.length, totalPages: 1 }),
	"/products/facets": ok({ ...FACETS, total: rows.length }),
});

const queriesTo = (fetchMock, path) =>
	fetchMock.mock.calls
		.map(([req]) => new URL(/** @type {Request} */ (req).url))
		.filter((u) => u.pathname === `/api${path}`)
		.map((u) => Object.fromEntries(u.searchParams));

const renderAt = (route) =>
	renderWithProviders(
		<Routes>
			<Route path="/products" element={<Products />} />
			<Route path="/category/:slug" element={<Products />} />
		</Routes>,
		{ route },
	);

describe("Products", () => {
	it("lists the products with prices and a sale badge", async () => {
		stubApi(routes());
		renderAt("/products");
		expect(screen.getByRole("heading", { level: 1, name: "Ready to wear" })).toBeInTheDocument();
		const sale = await screen.findByTestId("product-card-grey-suit");
		expect(within(sale).getByText("Sale")).toBeInTheDocument();
		expect(within(sale).getByRole("link")).toHaveAttribute("href", "/products/grey-suit");
	});

	it("turns a ticked filter into an API query and lists sizes in chart order", async () => {
		const fetchMock = stubApi(routes());
		const user = userEvent.setup();
		renderAt("/products?sort=price_asc");
		const panel = (await screen.findAllByTestId("filter-panel"))[0];
		const sizes = within(panel)
			.getAllByRole("checkbox")
			.map((c) => c.closest("label")?.textContent ?? c.parentElement?.textContent);
		expect(sizes.findIndex((t) => t?.startsWith("40R"))).toBeLessThan(sizes.findIndex((t) => t?.startsWith("42R")));

		await user.click(within(panel).getByTestId("filter-size-42R"));
		await vi.waitFor(() =>
			expect(queriesTo(fetchMock, "/products").at(-1)).toMatchObject({ size: "42R", sort: "price_asc" }),
		);
		expect(queriesTo(fetchMock, "/products/facets").at(-1)).toEqual({ size: "42R" });
	});

	it("fixes the category from the address and hides that filter", async () => {
		const fetchMock = stubApi(routes());
		renderAt("/category/solids");
		expect(await screen.findByRole("heading", { level: 1, name: "Solids" })).toBeInTheDocument();
		await vi.waitFor(() => expect(queriesTo(fetchMock, "/products").at(-1)).toMatchObject({ category: "solids" }));
		expect(screen.queryByTestId("filter-category-solids")).not.toBeInTheDocument();
	});

	it("shows Not Found for a category that does not exist", async () => {
		stubApi(routes());
		renderAt("/category/no-such-thing");
		expect(await screen.findByRole("heading", { level: 1, name: /moved or never existed/ })).toBeInTheDocument();
	});

	it("offers to clear filters when nothing matches", async () => {
		stubApi(routes([]));
		renderAt("/products?size=42R&sort=price_desc");
		const empty = await screen.findByTestId("products-empty");
		expect(within(empty).getByRole("link", { name: "Clear filters" })).toHaveAttribute("href", "/products?sort=price_desc");
	});
});
