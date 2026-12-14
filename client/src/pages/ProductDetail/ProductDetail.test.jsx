import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Route, Routes } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { jsonResponse, renderWithProviders } from "@/test/renderWithProviders";
import { stubApi } from "@/test/stubApi";
import ProductDetail from "./ProductDetail";

afterEach(() => vi.unstubAllGlobals());

const ok = (data) => ({ success: true, message: null, data });

const PRODUCT = {
	id: "p1",
	slug: "navy-blazer",
	title: "Navy Blazer",
	category: { slug: "solids", name: "Solids" },
	fit: "classic",
	price: 52500,
	compareAtPrice: null,
	currency: "USD",
	isNew: true,
	isOnSale: false,
	rating: { avg: 4.5, count: 2 },
	images: [
		{
			url: "http://localhost/1.webp",
			alt: "Navy Blazer, front view",
			type: "front",
			width: 1200,
			height: 1500,
			blurDataUrl: null,
		},
	],
	swatches: [{ name: "Navy", hex: "#1F2A44" }],
	sizes: [
		{ size: "40R", availability: "in_stock" },
		{ size: "42L", availability: "low_stock" },
		{ size: "44R", availability: "sold_out" },
	],
	availability: "in_stock",
	badges: ["new"],
	shortDescription: "A navy blazer.",
	description: "First paragraph.\n\n### Details\n\n- **Cloth:** 100% wool\n- **Fit:** Classic",
	lapelStyle: "Peak",
	closure: "Double-breasted",
	lining: "Fully lined",
	origin: "Portugal",
	seoTitle: null,
	seoDescription: null,
	fabric: {
		slug: "navy-twill",
		name: "Navy Twill",
		mill: "Test Mill",
		origin: "Biella",
		composition: "100% wool",
		weightGsm: 260,
		weave: "Twill",
	},
	collections: [],
	variants: [],
};

const renderAt = (route) =>
	renderWithProviders(
		<Routes>
			<Route path="/products/:slug" element={<ProductDetail />} />
		</Routes>,
		{ route },
	);

describe("ProductDetail", () => {
	it("shows the product, its details and the wholesale route", async () => {
		stubApi({ "/products/navy-blazer": ok(PRODUCT), "/products/navy-blazer/related": ok([]) });
		renderAt("/products/navy-blazer");
		expect(await screen.findByRole("heading", { level: 1, name: "Navy Blazer" })).toBeInTheDocument();
		expect(screen.getByText("Cloth:", { selector: "strong" })).toBeInTheDocument();
		expect(screen.getByTestId("product-wholesale")).toHaveAttribute("href", "/quote?product=navy-blazer");
		expect(screen.getByTestId("product-demo-notice")).toHaveTextContent(/not open in this prototype/);
	});

	it("tells the availability of the chosen size", async () => {
		stubApi({ "/products/navy-blazer": ok(PRODUCT), "/products/navy-blazer/related": ok([]) });
		const user = userEvent.setup();
		renderAt("/products/navy-blazer");
		const status = await screen.findByTestId("product-availability");
		expect(status).toHaveTextContent("Choose a size");

		await user.click(screen.getByTestId("product-size-42L"));
		expect(status).toHaveTextContent("42L: Only a few left");
		expect(screen.getByTestId("product-size-42L")).toHaveAttribute("aria-pressed", "true");
		await user.click(screen.getByRole("button", { name: "44R, sold out" }));
		expect(status).toHaveTextContent("44R: Sold out");
	});

	it("opens a jacket size guide for the sizes this product comes in", async () => {
		stubApi({ "/products/navy-blazer": ok(PRODUCT), "/products/navy-blazer/related": ok([]) });
		const user = userEvent.setup();
		renderAt("/products/navy-blazer");
		await user.click(await screen.findByTestId("product-size-guide"));
		const dialog = screen.getByRole("dialog", { name: "Jacket sizes" });
		const rows = within(dialog).getAllByRole("row").slice(1);
		//? size-chart order: regulars, then shorts, then longs
		expect(rows.map((r) => r.firstChild?.textContent)).toEqual(["40R", "44R", "42L"]);
	});

	it("shows Not Found when the product does not exist", async () => {
		stubApi({ "/products/gone": () => jsonResponse({ success: false, message: "This product is not available." }, 404) });
		renderAt("/products/gone");
		expect(await screen.findByRole("heading", { level: 1, name: /moved or never existed/ })).toBeInTheDocument();
	});
});
