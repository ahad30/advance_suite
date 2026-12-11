import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderWithProviders } from "@/test/renderWithProviders";
import { NotFound } from "./ErrorPage";

describe("NotFound", () => {
	it("explains the 404 and links back to the shop", () => {
		renderWithProviders(<NotFound />, { route: "/nowhere" });
		expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/moved or never existed/);
		expect(screen.getByTestId("error-page-home")).toHaveAttribute("href", "/");
	});
});
