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
	it("links the logo home and the icons to search, wishlist and cart", () => {
		stubApi();
		renderWithProviders(<Navbar />);
		expect(screen.getByTestId("header-logo")).toHaveAttribute("href", "/");
		expect(screen.getByRole("link", { name: "Search" })).toHaveAttribute("href", "/products");
		expect(screen.getByRole("link", { name: "Wishlist" })).toHaveAttribute("href", "/wishlist");
		expect(screen.getByRole("link", { name: "Cart" })).toHaveAttribute("href", "/cart");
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
});

describe("MegaMenu", () => {
	it("opens from the keyboard with categories, counts, collections and the featured fabric", async () => {
		stubApi();
		const user = userEvent.setup();
		renderWithProviders(<Navbar />);
		const shop = screen.getByTestId("mega-menu-shop");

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
		expect(screen.getByRole("link", { name: /Start your suit/ })).toHaveAttribute("href", "/made-to-measure");
	});

	it("closes on Esc and returns focus to Shop", async () => {
		stubApi();
		const user = userEvent.setup();
		renderWithProviders(<Navbar />);
		const shop = screen.getByTestId("mega-menu-shop");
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
		screen.getByTestId("mega-menu-shop").focus();

		await user.keyboard("{ArrowRight}");
		expect(within(menu).getByRole("link", { name: "Made to Measure" })).toHaveFocus();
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
		await user.click(within(dialog).getByRole("button", { name: "Shop" }));
		expect(await within(dialog).findByRole("link", { name: /Dinner Jackets/ })).toHaveAttribute(
			"href",
			"/category/dinner-jackets",
		);

		await user.keyboard("{Escape}");
		expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
		expect(open).toHaveFocus();
	});
});
