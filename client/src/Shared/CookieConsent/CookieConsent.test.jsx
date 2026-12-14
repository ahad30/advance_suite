import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { renderWithProviders } from "@/test/renderWithProviders";
import CookieConsent, { COOKIE_NOTICE_KEY } from "./CookieConsent";

describe("CookieConsent", () => {
	it("shows the notice with a link to what the site stores", () => {
		renderWithProviders(<CookieConsent />);
		expect(screen.getByRole("region", { name: "Cookie notice" })).toBeInTheDocument();
		expect(screen.getByRole("link", { name: "What it stores" })).toHaveAttribute("href", "/about#privacy");
	});

	it("hides once dismissed and stays hidden after a reload", async () => {
		const first = renderWithProviders(<CookieConsent />);
		await userEvent.setup().click(screen.getByRole("button", { name: "Got it" }));
		expect(screen.queryByTestId("cookie-notice")).not.toBeInTheDocument();
		expect(window.localStorage.getItem(COOKIE_NOTICE_KEY)).toBe("true");

		first.unmount();
		renderWithProviders(<CookieConsent />);
		expect(screen.queryByTestId("cookie-notice")).not.toBeInTheDocument();
	});
});
