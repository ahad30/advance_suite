import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { renderWithProviders } from "@/test/renderWithProviders";
import { stubApi } from "@/test/stubApi";
import Home from "./Home";

//? the lazy chunk is transformed on first import, which is slow under Vitest; do it once up front
beforeAll(() => import("./sections/BelowTheFold"), 30_000);
afterEach(() => vi.unstubAllGlobals());

const BELOW_THE_FOLD = [
	"home-look",
	"home-new-season",
	"home-lookbook",
	"home-atelier",
	"home-fabric-library",
	"home-cloth-reveal",
	"home-craft",
	"home-factory",
	"home-brand",
	"home-private-label",
	"home-occasions",
	"home-journal",
	"home-wholesale-journey",
	"home-fit",
	"home-newsletter",
	"home-final",
];

const requestedPaths = (fetchMock) => fetchMock.mock.calls.map(([req]) => new URL(/** @type {Request} */ (req).url).pathname);

//? these render the whole page in jsdom, which is slow when every test file runs at once
describe("Home", { timeout: 15_000 }, () => {
	it("leads with wholesale, then offers the two ways in", () => {
		stubApi();
		renderWithProviders(<Home />);
		expect(screen.getByRole("heading", { level: 1, name: "Your Brand. Our Craft." })).toBeInTheDocument();
		expect(screen.getByTestId("hero-slide-wholesale")).toHaveAttribute("data-active", "true");
		expect(screen.getByTestId("hero-quote")).toHaveAttribute("href", "/quote");
		expect(screen.getByTestId("hero-quote")).toHaveTextContent("Create your collection");
		expect(screen.getByTestId("hero-private-label")).toHaveAttribute("href", "/private-label");
		expect(screen.getByTestId("hero-shop")).toHaveAttribute("href", "/products");
		expect(screen.getByTestId("hero-fabrics")).toHaveAttribute("href", "/fabrics");
		expect(screen.getByTestId("hero-slide-retail")).toHaveAttribute("inert");

		const journey = screen.getByTestId("home-journey");
		expect(within(journey).getByRole("heading", { name: "Exceptional Tailoring. Endless Possibilities." })).toBeVisible();
		expect(screen.getByTestId("home-journey-wholesale")).toHaveAttribute("href", "/quote");
		expect(screen.getByTestId("home-journey-wholesale-more")).toHaveAttribute("href", "/wholesale");
		expect(screen.getByTestId("home-journey-retail")).toHaveAttribute("href", "/products");
		expect(screen.getByTestId("home-journey-retail-more")).toHaveAttribute("href", "/fabrics");
	});

	it("builds the rest of the page once idle, in order, without asking the API until a section is near", async () => {
		const fetchMock = stubApi();
		renderWithProviders(<Home />);
		expect(screen.queryByTestId("home-look")).not.toBeInTheDocument();

		await screen.findByTestId("home-final", {}, { timeout: 10_000 });
		const rest = screen.getByTestId("home-rest");
		const order = [...rest.querySelectorAll("section[data-testid]")].map((s) => s.getAttribute("data-testid"));
		expect(order).toEqual(BELOW_THE_FOLD);
		//? jsdom's IntersectionObserver never fires, so no section is "near"
		expect(requestedPaths(fetchMock)).toEqual([]);
	});

	it("asks for the showroom cloths only once a later hero slide is shown, and links the chosen one", async () => {
		const fetchMock = stubApi();
		const user = userEvent.setup();
		renderWithProviders(<Home />);
		const showroomRequests = () =>
			fetchMock.mock.calls.filter(([req]) => new URL(/** @type {Request} */ (req).url).search === "?limit=48");
		await screen.findByTestId("home-final", {}, { timeout: 10_000 });
		expect(showroomRequests()).toHaveLength(0);

		await user.click(screen.getByTestId("hero-dot-2"));
		expect(screen.getByTestId("hero-slide-studio")).toHaveAttribute("data-active", "true");
		expect(screen.getByTestId("home-hero")).toHaveAttribute("data-autoplay", "off");
		const [swatch] = await screen.findAllByTestId("hero-swatch-charcoal-flannel");
		expect(showroomRequests()).toHaveLength(1);
		expect(screen.getByTestId("hero-studio")).toHaveAttribute("href", "/suit-studio?fabric=navy-twill");

		await user.click(swatch);
		expect(screen.getByTestId("hero-studio")).toHaveAttribute("href", "/suit-studio?fabric=charcoal-flannel");
		expect(screen.getByTestId("hero-studio-quote")).toHaveAttribute("href", "/quote?fabric=charcoal-flannel");
		expect(screen.getByTestId("hero-stage")).toHaveAttribute("data-fabric", "charcoal-flannel");
		expect(screen.getAllByTestId("hero-showroom-selected")[0]).toHaveTextContent("Charcoal Flannel");
	});

	it("makes no delivery, returns or alteration promises", async () => {
		stubApi();
		const { container } = renderWithProviders(<Home />);
		await screen.findByTestId("home-final", {}, { timeout: 10_000 });
		expect(container).not.toHaveTextContent(/free shipping|free alteration|alterations on us|easy returns|within 30 days/i);
	});
});
