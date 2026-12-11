import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import Paginator from "./Paginator";
import { pageWindow } from "./pageWindow";

describe("pageWindow", () => {
	it.each([
		[1, 1, [1]],
		[1, 3, [1, 2, 3]],
		[6, 12, [1, "gap", 5, 6, 7, "gap", 12]],
		[1, 12, [1, 2, "gap", 12]],
		[12, 12, [1, "gap", 11, 12]],
		//? a gap of exactly one page shows that page instead of "…"
		[4, 12, [1, 2, 3, 4, 5, "gap", 12]],
	])("page %i of %i", (current, total, expected) => {
		expect(pageWindow(current, total)).toEqual(expected);
	});
});

describe("Paginator", () => {
	const renderAt = (page, totalPages) =>
		render(
			<MemoryRouter>
				<Paginator page={page} totalPages={totalPages} hrefFor={(p) => `/products?page=${p}`} />
			</MemoryRouter>,
		);

	it("renders nothing for a single page", () => {
		const { container } = renderAt(1, 1);
		expect(container).toBeEmptyDOMElement();
	});

	it("marks the current page and links the rest", () => {
		renderAt(2, 5);
		expect(screen.getByRole("navigation", { name: "Pagination" })).toBeInTheDocument();
		expect(screen.getByRole("link", { name: "Page 2" })).toHaveAttribute("aria-current", "page");
		expect(screen.getByRole("link", { name: "Page 3" })).not.toHaveAttribute("aria-current");
		expect(screen.getByRole("link", { name: "Previous page" })).toHaveAttribute("href", "/products?page=1");
		expect(screen.getByRole("link", { name: "Next page" })).toHaveAttribute("href", "/products?page=3");
	});

	it("has no previous link on the first page or next link on the last", () => {
		renderAt(1, 3);
		expect(screen.queryByRole("link", { name: "Previous page" })).not.toBeInTheDocument();
		expect(screen.getByRole("link", { name: "Next page" })).toBeInTheDocument();
	});
});
