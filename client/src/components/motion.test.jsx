import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import SwatchZoom from "@/features/Fabrics/SwatchZoom";
import MaskReveal from "./MaskReveal/MaskReveal";
import MovingBorder from "./MovingBorder/MovingBorder";
import TiltCard from "./TiltCard/TiltCard";

describe("MaskReveal", () => {
	it("keeps the heading text whole, so its accessible name does not change", () => {
		render(
			<h2>
				<MaskReveal>
					New <em>this</em> season
				</MaskReveal>
			</h2>,
		);
		expect(screen.getByRole("heading", { name: "New this season" })).toBeInTheDocument();
	});

	it("renders the text plainly under reduced motion", () => {
		globalThis.__reducedMotion = true;
		const { container } = render(
			<h2>
				<MaskReveal>Begin with the cloth.</MaskReveal>
			</h2>,
		);
		expect(container.querySelector("h2")?.innerHTML).toBe("Begin with the cloth.");
	});
});

describe("MovingBorder", () => {
	it("wraps the control without hiding it, and keeps its light out of the accessibility tree", () => {
		render(
			<MovingBorder>
				<button type="button">Create your collection</button>
			</MovingBorder>,
		);
		const button = screen.getByRole("button", { name: "Create your collection" });
		const frame = button.closest("[data-moving-border]");
		expect(frame).not.toBeNull();
		expect(frame?.querySelectorAll('[aria-hidden="true"]')).toHaveLength(2);
	});
});

describe("TiltCard", () => {
	it("renders its content, and only that, under reduced motion", () => {
		globalThis.__reducedMotion = true;
		const { container } = render(
			<TiltCard>
				<a href="/products/a">A jacket</a>
			</TiltCard>,
		);
		expect(screen.getByRole("link", { name: "A jacket" })).toBeInTheDocument();
		expect(container.querySelector('[aria-hidden="true"]')).toBeNull();
	});
});

describe("SwatchZoom lens", () => {
	const move = (el, pointerType) => fireEvent.pointerMove(el, { pointerType, clientX: 10, clientY: 10 });

	it("shows a magnifier for a mouse and hides it when the pointer leaves", () => {
		render(<SwatchZoom src="/swatch.jpg" alt="Navy twill swatch" lens />);
		const swatch = screen.getByTestId("fabric-zoom");
		move(swatch, "mouse");
		expect(screen.getByTestId("fabric-lens")).toBeInTheDocument();
		fireEvent.pointerLeave(swatch);
		expect(screen.queryByTestId("fabric-lens")).toBeNull();
	});

	it("shows no magnifier for touch, or without the lens option", () => {
		const { unmount } = render(<SwatchZoom src="/swatch.jpg" alt="Navy twill swatch" lens />);
		move(screen.getByTestId("fabric-zoom"), "touch");
		expect(screen.queryByTestId("fabric-lens")).toBeNull();
		unmount();
		render(<SwatchZoom src="/swatch.jpg" alt="Navy twill swatch" />);
		move(screen.getByTestId("fabric-zoom"), "mouse");
		expect(screen.queryByTestId("fabric-lens")).toBeNull();
	});

	it("hides the magnifier once the swatch is zoomed in", () => {
		render(<SwatchZoom src="/swatch.jpg" alt="Navy twill swatch" lens />);
		const swatch = screen.getByTestId("fabric-zoom");
		move(swatch, "mouse");
		fireEvent.click(swatch);
		expect(screen.queryByTestId("fabric-lens")).toBeNull();
	});
});
