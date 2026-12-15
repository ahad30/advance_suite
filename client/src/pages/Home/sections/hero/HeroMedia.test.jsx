import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import HeroMedia from "./HeroMedia";

const fallback = <div data-testid="drawn-scene" />;

describe("HeroMedia", () => {
	it("shows the drawn scene, captioned as an illustration, while no image is supplied", () => {
		const { container } = render(
			<HeroMedia desktop="retailDesktop" mobile="retailMobile" tone="dark" fallback={fallback} supplied={{}} />,
		);
		expect(screen.getByTestId("drawn-scene")).toBeInTheDocument();
		expect(screen.getByText("Illustration")).toBeInTheDocument();
		expect(container.querySelector("img")).toBeNull();
	});

	it("serves supplied imagery as AVIF and WebP, mobile crop first, and labels generated imagery", () => {
		const supplied = {
			wholesaleDesktop: { kind: "ai-generated", alt: "", focal: { desktop: "70% 40%" } },
			wholesaleMobile: { kind: "ai-generated", alt: "" },
		};
		const { container } = render(
			<HeroMedia
				desktop="wholesaleDesktop"
				mobile="wholesaleMobile"
				priority
				tone="dark"
				fallback={fallback}
				supplied={supplied}
			/>,
		);
		expect(screen.queryByTestId("drawn-scene")).toBeNull();
		const sources = [...container.querySelectorAll("source")];
		expect(sources.map((s) => [s.getAttribute("media"), s.getAttribute("type")])).toEqual([
			["(max-width: 1023px)", "image/avif"],
			["(max-width: 1023px)", "image/webp"],
			[null, "image/avif"],
			[null, "image/webp"],
		]);
		const img = /** @type {HTMLImageElement} */ (container.querySelector("img"));
		expect(img).toHaveAttribute("loading", "eager");
		expect(img).toHaveAttribute("fetchpriority", "high");
		expect(img).toHaveAttribute("width", "2880");
		expect(screen.getByText(/AI-generated imagery, not a photograph of real products or premises/)).toBeInTheDocument();
	});

	it("loads later slides lazily", () => {
		const supplied = { retailDesktop: { kind: "licensed", alt: "A tailored suit", credit: "Studio name" } };
		const { container } = render(<HeroMedia desktop="retailDesktop" tone="dark" fallback={fallback} supplied={supplied} />);
		expect(container.querySelector("img")).toHaveAttribute("loading", "lazy");
		expect(screen.getByText("Licensed photography · Studio name")).toBeInTheDocument();
	});
});
