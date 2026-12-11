import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import Accordion from "./Accordion";

const ITEMS = [
	{ value: "fabric", title: "Fabric", content: "Wool from Biella" },
	{ value: "fit", title: "Fit", content: "Tailored through the waist" },
	{ value: "care", title: "Care", content: "Dry clean only" },
];

describe("Accordion", () => {
	it("opens one section at a time and reports it with aria-expanded", async () => {
		const user = userEvent.setup();
		render(<Accordion items={ITEMS} />);
		const fabric = screen.getByRole("button", { name: "Fabric" });
		const fit = screen.getByRole("button", { name: "Fit" });

		expect(fabric).toHaveAttribute("aria-expanded", "false");
		await user.click(fabric);
		expect(fabric).toHaveAttribute("aria-expanded", "true");
		expect(screen.getByText("Wool from Biella")).toBeVisible();

		await user.click(fit);
		expect(fit).toHaveAttribute("aria-expanded", "true");
		expect(fabric).toHaveAttribute("aria-expanded", "false");
	});

	it("collapses an open section when clicked again", async () => {
		const user = userEvent.setup();
		render(<Accordion items={ITEMS} defaultValue="care" />);
		const care = screen.getByRole("button", { name: "Care" });
		expect(care).toHaveAttribute("aria-expanded", "true");
		await user.click(care);
		expect(care).toHaveAttribute("aria-expanded", "false");
	});

	it("moves between headers with the arrow keys, Home and End", async () => {
		const user = userEvent.setup();
		render(<Accordion items={ITEMS} />);
		screen.getByRole("button", { name: "Fabric" }).focus();

		await user.keyboard("{ArrowDown}");
		expect(screen.getByRole("button", { name: "Fit" })).toHaveFocus();
		await user.keyboard("{End}");
		expect(screen.getByRole("button", { name: "Care" })).toHaveFocus();
		await user.keyboard("{Home}");
		expect(screen.getByRole("button", { name: "Fabric" })).toHaveFocus();
	});

	it("keeps several sections open in multiple mode", async () => {
		const user = userEvent.setup();
		render(<Accordion items={ITEMS} type="multiple" />);
		await user.click(screen.getByRole("button", { name: "Fabric" }));
		await user.click(screen.getByRole("button", { name: "Fit" }));
		expect(screen.getByRole("button", { name: "Fabric" })).toHaveAttribute("aria-expanded", "true");
		expect(screen.getByRole("button", { name: "Fit" })).toHaveAttribute("aria-expanded", "true");
	});
});
