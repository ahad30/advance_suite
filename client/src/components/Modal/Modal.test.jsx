import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import Modal from "./Modal";

const setup = () =>
	render(
		<Modal title="Size guide" description="How our jackets fit" trigger={<button type="button">Open guide</button>}>
			<input aria-label="Chest" />
			<button type="button">Convert</button>
		</Modal>,
	);

describe("Modal", () => {
	it("opens as a named dialog and moves focus inside", async () => {
		const user = userEvent.setup();
		setup();
		await user.click(screen.getByRole("button", { name: "Open guide" }));

		const dialog = screen.getByRole("dialog", { name: "Size guide" });
		expect(dialog).toHaveAccessibleDescription("How our jackets fit");
		expect(dialog).toContainElement(/** @type {HTMLElement} */ (document.activeElement));
	});

	it("keeps Tab inside the dialog", async () => {
		const user = userEvent.setup();
		setup();
		await user.click(screen.getByRole("button", { name: "Open guide" }));
		const dialog = screen.getByRole("dialog");

		for (let i = 0; i < 5; i++) {
			await user.tab();
			expect(dialog).toContainElement(/** @type {HTMLElement} */ (document.activeElement));
		}
	});

	it("closes on Esc and returns focus to the trigger", async () => {
		const user = userEvent.setup();
		setup();
		const trigger = screen.getByRole("button", { name: "Open guide" });
		await user.click(trigger);
		await user.keyboard("{Escape}");

		expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
		expect(trigger).toHaveFocus();
	});

	it("closes from the close button", async () => {
		const user = userEvent.setup();
		setup();
		await user.click(screen.getByRole("button", { name: "Open guide" }));
		await user.click(screen.getByRole("button", { name: "Close" }));
		expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
	});
});
