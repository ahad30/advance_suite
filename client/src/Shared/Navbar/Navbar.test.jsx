import { act, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderWithProviders } from "@/test/renderWithProviders";
import { stubApi } from "@/test/stubApi";
import Navbar from "./Navbar";

afterEach(() => {
	vi.unstubAllGlobals();
	window.scrollY = 0;
});

const scrollTo = async (y) => {
	window.scrollY = y;
	await act(async () => {
		window.dispatchEvent(new Event("scroll"));
		await new Promise((r) => requestAnimationFrame(() => r(undefined)));
	});
};

describe("Navbar", () => {
	it("links the logo home, search to the catalogue and the quote button to the wholesale request", () => {
		stubApi();
		renderWithProviders(<Navbar />);
		expect(screen.getByTestId("header-logo")).toHaveAttribute("href", "/");
		expect(screen.getByRole("link", { name: "Search ready to wear" })).toHaveAttribute("href", "/products");
		expect(screen.getByTestId("header-quote")).toHaveAttribute("href", "/quote");
		//? cart and wishlist pages arrive with retail milestone (e); until then the header must not link to them
		expect(screen.queryByRole("link", { name: "Wishlist" })).not.toBeInTheDocument();
		expect(screen.queryByRole("link", { name: "Cart" })).not.toBeInTheDocument();
	});

	it("lists the main sections in wholesale-first order", () => {
		stubApi();
		renderWithProviders(<Navbar />);
		const items = within(screen.getByTestId("mega-menu")).getAllByRole("listitem");
		expect(items.map((li) => li.textContent)).toEqual([
			"Wholesale",
			"Ready to Wear",
			"Made to Measure",
			"Fabrics",
			"Private Label",
			"About",
		]);
	});

	it("shrinks once the page scrolls and grows back at the top", async () => {
		stubApi();
		renderWithProviders(<Navbar />);
		const header = screen.getByTestId("site-header");
		expect(header).toHaveAttribute("data-scrolled", "false");

		await scrollTo(200);
		expect(header).toHaveAttribute("data-scrolled", "true");
		expect(header.firstElementChild).toHaveClass("h-16");

		await scrollTo(0);
		expect(header).toHaveAttribute("data-scrolled", "false");
		expect(header.firstElementChild).toHaveClass("h-20");
	});

	it("tucks away while scrolling down, comes back on the way up, and stays while the pointer is on it", async () => {
		stubApi();
		renderWithProviders(<Navbar />);
		const header = screen.getByTestId("site-header");

		await scrollTo(600);
		await scrollTo(900);
		expect(header).toHaveAttribute("data-hidden", "true");
		await scrollTo(860);
		expect(header).toHaveAttribute("data-hidden", "false");

		await scrollTo(1200);
		expect(header).toHaveAttribute("data-hidden", "true");
		await userEvent.hover(header);
		expect(header).toHaveAttribute("data-hidden", "false");
	});

	it("never tucks away under reduced motion", async () => {
		globalThis.__reducedMotion = true;
		stubApi();
		renderWithProviders(<Navbar />);
		await scrollTo(600);
		await scrollTo(1400);
		expect(screen.getByTestId("site-header")).toHaveAttribute("data-hidden", "false");
	});
});

describe("MegaMenu", () => {
	it("opens from the keyboard with categories, counts, collections and the featured fabric", async () => {
		stubApi();
		const user = userEvent.setup();
		renderWithProviders(<Navbar />);
		const shop = screen.getByTestId("mega-menu-rtw");

		shop.focus();
		await user.keyboard("{Enter}");
		expect(shop).toHaveAttribute("aria-expanded", "true");

		const solids = await screen.findByTestId("mega-menu-category-solids");
		expect(solids).toHaveAttribute("href", "/category/solids");
		expect(solids).toHaveTextContent("Solids(6 products)");
		expect(screen.getByTestId("mega-menu-collection-the-wedding-edit")).toHaveAttribute(
			"href",
			"/collections/the-wedding-edit",
		);
		//? featured = the most-used fabric, not the first returned
		expect(await screen.findByRole("link", { name: /Charcoal Flannel/ })).toHaveAttribute(
			"href",
			"/fabrics/charcoal-flannel",
		);
		expect(within(screen.getByTestId("mega-menu")).getByRole("link", { name: /Request a quote/ })).toHaveAttribute(
			"href",
			"/quote",
		);
	});

	it("closes on Esc and returns focus to Ready to Wear", async () => {
		stubApi();
		const user = userEvent.setup();
		renderWithProviders(<Navbar />);
		const shop = screen.getByTestId("mega-menu-rtw");
		shop.focus();
		await user.keyboard("{Enter}");
		await screen.findByTestId("mega-menu-category-solids");

		await user.keyboard("{ArrowDown}");
		await user.keyboard("{Escape}");
		expect(shop).toHaveAttribute("aria-expanded", "false");
		expect(shop).toHaveFocus();
	});

	it("moves between the top items with the arrow keys", async () => {
		stubApi();
		const user = userEvent.setup();
		renderWithProviders(<Navbar />);
		const menu = screen.getByTestId("mega-menu");
		screen.getByTestId("mega-menu-rtw").focus();

		await user.keyboard("{ArrowRight}");
		expect(within(menu).getByRole("link", { name: "Made to Measure" })).toHaveFocus();
		await user.keyboard("{ArrowLeft}{ArrowLeft}");
		expect(within(menu).getByRole("link", { name: "Wholesale" })).toHaveFocus();
	});
});

describe("MobileMenu", () => {
	it("opens a dialog with categories and collections, and closes on Esc", async () => {
		stubApi();
		const user = userEvent.setup();
		renderWithProviders(<Navbar />);
		const open = screen.getByTestId("mobile-menu-open");

		await user.click(open);
		const dialog = screen.getByRole("dialog", { name: "Menu" });
		expect(within(dialog).getAllByRole("link")[0]).toHaveAttribute("href", "/wholesale");
		await user.click(within(dialog).getByRole("button", { name: "Ready to Wear" }));
		expect(await within(dialog).findByRole("link", { name: /Dinner Jackets/ })).toHaveAttribute(
			"href",
			"/category/dinner-jackets",
		);

		await user.keyboard("{Escape}");
		expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
		expect(open).toHaveFocus();
	});
});
