import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import Drawer from "./Drawer";

const setup = (props = {}) =>
	render(
		<Drawer
			title="Your bag"
			trigger={<button type="button">Open bag</button>}
			footer={<button type="button">Checkout</button>}
			{...props}
		>
			<a href="/cart">View bag</a>
		</Drawer>,
	);

describe("Drawer", () => {
	it("opens as a named dialog with its footer", async () => {
		const user = userEvent.setup();
		setup();
		await user.click(screen.getByRole("button", { name: "Open bag" }));

		const dialog = screen.getByRole("dialog", { name: "Your bag" });
		expect(dialog).toContainElement(screen.getByRole("button", { name: "Checkout" }));
		expect(dialog).toContainElement(/** @type {HTMLElement} */ (document.activeElement));
	});

	it("traps Tab, closes on Esc and returns focus to the trigger", async () => {
		const user = userEvent.setup();
		setup();
		const trigger = screen.getByRole("button", { name: "Open bag" });
		await user.click(trigger);
		const dialog = screen.getByRole("dialog");

		for (let i = 0; i < 4; i++) {
			await user.tab();
			expect(dialog).toContainElement(/** @type {HTMLElement} */ (document.activeElement));
		}
		await user.keyboard("{Escape}");
		expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
		expect(trigger).toHaveFocus();
	});

	it("keeps a hidden title available to screen readers", async () => {
		const user = userEvent.setup();
		setup({ hideTitle: true, title: "Menu" });
		await user.click(screen.getByRole("button", { name: "Open bag" }));
		expect(screen.getByRole("dialog", { name: "Menu" })).toBeInTheDocument();
	});
});
