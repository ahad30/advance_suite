import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { jsonResponse, renderWithProviders } from "@/test/renderWithProviders";
import { DEFAULT_ROUTES, serverError, stubApi } from "@/test/stubApi";
import Home from "./Home";

afterEach(() => vi.unstubAllGlobals());

describe("Home", () => {
	it("leads with wholesale, then offers the ready-to-wear line", () => {
		stubApi();
		renderWithProviders(<Home />);
		expect(screen.getByRole("heading", { level: 1, name: /Tailored menswear for retailers/ })).toBeInTheDocument();
		expect(screen.getByTestId("hero-quote")).toHaveAttribute("href", "/wholesale#quote");
		expect(screen.getByTestId("hero-shop")).toHaveAttribute("href", "/products");
		expect(screen.getByTestId("home-path-wholesale")).toHaveAttribute("href", "/wholesale");
		expect(screen.getByTestId("home-path-retail")).toHaveAttribute("href", "/products");
		expect(within(screen.getByTestId("home-process")).getAllByRole("listitem")).toHaveLength(5);
		expect(screen.getByTestId("quote-cta-request")).toHaveAttribute("href", "/wholesale#quote");
	});

	it("makes no delivery, returns or alteration promises", () => {
		stubApi();
		const { container } = renderWithProviders(<Home />);
		expect(container).not.toHaveTextContent(/free shipping|free alteration|alterations on us|easy returns|within 30 days/i);
	});

	it("fills the sections from the API", async () => {
		const fetchMock = stubApi();
		renderWithProviders(<Home />);

		const solids = await screen.findByTestId("home-category-solids");
		expect(solids).toHaveAttribute("href", "/category/solids");
		expect(solids).toHaveTextContent("6 pieces");
		expect(screen.getByTestId("home-category-dinner-jackets")).toHaveTextContent("1 piece");

		expect(await screen.findByTestId("home-collection-the-wedding-edit")).toHaveAttribute(
			"href",
			"/collections/the-wedding-edit",
		);
		const fabrics = await screen.findAllByTestId(/^home-fabric-/);
		//? most-used fabric first
		expect(fabrics.map((f) => f.dataset.testid)).toEqual(["home-fabric-charcoal-flannel", "home-fabric-navy-twill"]);

		const paths = fetchMock.mock.calls.map(([req]) => new URL(/** @type {Request} */ (req).url).pathname);
		expect(new Set(paths)).toEqual(new Set(["/api/categories", "/api/collections", "/api/fabrics"]));
	});

	it("offers a retry when categories fail, and hides sections with nothing to show", async () => {
		let categoriesFail = true;
		stubApi({
			"/categories": () => (categoriesFail ? serverError() : jsonResponse(DEFAULT_ROUTES["/categories"])),
			"/collections": serverError,
			"/fabrics": { ...DEFAULT_ROUTES["/fabrics"], data: [] },
		});
		renderWithProviders(<Home />);

		const error = await screen.findByTestId("home-categories-error");
		expect(within(error).getByText("Categories could not be loaded")).toBeInTheDocument();
		expect(screen.queryByRole("heading", { name: "Collections" })).not.toBeInTheDocument();
		expect(screen.queryByRole("heading", { name: "From the fabric library" })).not.toBeInTheDocument();
		expect(screen.getByRole("heading", { name: /A suit drafted for one person/ })).toBeInTheDocument();

		categoriesFail = false;
		await userEvent.setup().click(within(error).getByRole("button", { name: "Try again" }));
		expect(await screen.findByTestId("home-category-solids")).toBeInTheDocument();
	});
});
