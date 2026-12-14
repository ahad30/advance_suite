import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import Tabs from "./Tabs";

const ITEMS = [
	{ value: "details", label: "Details", content: "Half-canvas construction" },
	{ value: "fabric", label: "Fabric", content: "Wool hopsack" },
	{ value: "shipping", label: "Shipping", content: "Ships in 3 days" },
];

describe("Tabs", () => {
	it("shows the first panel, labelled by its tab", () => {
		render(<Tabs items={ITEMS} label="Product information" />);
		expect(screen.getByRole("tablist", { name: "Product information" })).toBeInTheDocument();
		expect(screen.getByRole("tab", { name: "Details" })).toHaveAttribute("aria-selected", "true");
		expect(screen.getByRole("tabpanel", { name: "Details" })).toHaveTextContent("Half-canvas construction");
	});

	it("moves with the arrow keys, wraps around, and shows the matching panel", async () => {
		const user = userEvent.setup();
		render(<Tabs items={ITEMS} label="Product information" />);
		screen.getByRole("tab", { name: "Details" }).focus();

		await user.keyboard("{ArrowRight}");
		expect(screen.getByRole("tab", { name: "Fabric" })).toHaveFocus();
		expect(screen.getByRole("tab", { name: "Fabric" })).toHaveAttribute("aria-selected", "true");
		expect(screen.getByRole("tabpanel")).toHaveTextContent("Wool hopsack");

		await user.keyboard("{ArrowRight}{ArrowRight}");
		expect(screen.getByRole("tab", { name: "Details" })).toHaveFocus();
		await user.keyboard("{ArrowLeft}");
		expect(screen.getByRole("tab", { name: "Shipping" })).toHaveAttribute("aria-selected", "true");
	});

	it("Tab lands on the selected tab, then leaves the tab list for the panel", async () => {
		const user = userEvent.setup();
		render(
			<>
				<button type="button">Before</button>
				<Tabs items={ITEMS} label="Product information" defaultValue="fabric" />
			</>,
		);
		screen.getByRole("button", { name: "Before" }).focus();
		await user.tab();
		expect(screen.getByRole("tab", { name: "Fabric" })).toHaveFocus();
		await user.tab();
		expect(screen.getByRole("tabpanel", { name: "Fabric" })).toHaveFocus();
	});
});
