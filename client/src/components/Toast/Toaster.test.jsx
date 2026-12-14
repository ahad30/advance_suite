import { act, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { showToast } from "@/features/UI/uiSlice";
import { renderWithProviders } from "@/test/renderWithProviders";
import Toaster from "./Toaster";

describe("Toaster", () => {
	it("shows toasts from the store and removes one when dismissed", async () => {
		const { store } = renderWithProviders(<Toaster />);
		act(() => {
			store.dispatch(showToast({ title: "Added to cart", description: "Navy Twill, 40R", tone: "success" }));
		});
		expect(screen.getByText("Added to cart")).toBeInTheDocument();
		expect(screen.getByText("Navy Twill, 40R")).toBeInTheDocument();

		await userEvent.setup().click(screen.getByRole("button", { name: "Dismiss" }));
		expect(screen.queryByText("Added to cart")).not.toBeInTheDocument();
		expect(store.getState().ui.toasts).toHaveLength(0);
	});

	it("keeps at most three, dropping the oldest", () => {
		const { store } = renderWithProviders(<Toaster />);
		act(() => {
			for (const n of [1, 2, 3, 4]) store.dispatch(showToast({ title: `Toast ${n}` }));
		});
		expect(screen.queryByText("Toast 1")).not.toBeInTheDocument();
		expect(screen.getAllByTestId("toast")).toHaveLength(3);
	});
});
