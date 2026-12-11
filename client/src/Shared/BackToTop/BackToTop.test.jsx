import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import BackToTop from "./BackToTop";

afterEach(() => {
	window.scrollY = 0;
});

const scrollTo = async (y) => {
	window.scrollY = y;
	await act(async () => {
		window.dispatchEvent(new Event("scroll"));
		await new Promise((r) => requestAnimationFrame(() => r(undefined)));
	});
};

describe("BackToTop", () => {
	it("stays hidden and out of the Tab order near the top", () => {
		render(<BackToTop />);
		const button = screen.getByTestId("back-to-top");
		expect(button).toHaveAttribute("aria-hidden", "true");
		expect(button).toHaveAttribute("tabindex", "-1");
	});

	it("appears after one screen of scrolling and scrolls back up", async () => {
		render(<BackToTop />);
		await scrollTo(window.innerHeight + 10);
		const button = screen.getByRole("button", { name: "Back to top" });
		expect(button).toHaveAttribute("tabindex", "0");

		fireEvent.click(button);
		expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: "smooth" });
	});

	it("jumps without animation under reduced motion", async () => {
		globalThis.__reducedMotion = true;
		render(<BackToTop />);
		await scrollTo(window.innerHeight + 10);
		fireEvent.click(screen.getByRole("button", { name: "Back to top" }));
		expect(window.scrollTo).toHaveBeenLastCalledWith({ top: 0, behavior: "auto" });
	});
});
