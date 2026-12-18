import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderWithProviders } from "@/test/renderWithProviders";
import { FOOTER_COLUMNS } from "@/utils/navigation";
import Footer from "./Footer";

describe("Footer", () => {
	it("closes inner pages with a quote call to action", () => {
		renderWithProviders(<Footer />, { route: "/fabrics" });
		expect(within(screen.getByTestId("footer-cta")).getByTestId("footer-cta-quote")).toHaveAttribute("href", "/quote");
	});

	it("leaves the call to action off the home page, which ends with its own", () => {
		renderWithProviders(<Footer />, { route: "/" });
		expect(screen.queryByTestId("footer-cta")).not.toBeInTheDocument();
	});

	it("lists every column's links, keeps the prototype statement, and hides the wordmark from screen readers", () => {
		renderWithProviders(<Footer />, { route: "/" });
		for (const col of FOOTER_COLUMNS) {
			const nav = screen.getByRole("navigation", { name: col.title });
			expect(
				within(nav)
					.getAllByRole("link")
					.map((a) => a.getAttribute("href")),
			).toEqual(col.links.map((l) => l.to));
		}
		expect(screen.getByText(/independent SaihanLabs demonstration prototype/)).toBeInTheDocument();
		expect(screen.getByTestId("footer-wordmark")).toHaveAttribute("aria-hidden", "true");
	});
});
