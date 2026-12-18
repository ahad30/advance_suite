import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DEMO_LABELS, FACTORY, LOOK, LOOKBOOK, MANIFESTO, WHOLESALE_JOURNEY } from "@/content/homeContent";
import { jsonResponse, renderWithProviders } from "@/test/renderWithProviders";
import { DEFAULT_ROUTES, serverError, stubApi } from "@/test/stubApi";
import BrandWall from "./BrandWall";
import ClothReveal from "./ClothReveal";
import FactoryCampus from "./FactoryCampus";
import FabricLibrary from "./FabricLibrary";
import FinalInvitation from "./FinalInvitation";
import FitGuide from "./FitGuide";
import HomeJournal from "./HomeJournal";
import HomeNewsletter from "./HomeNewsletter";
import Lookbook from "./Lookbook";
import NewThisSeason from "./NewThisSeason";
import Occasions from "./Occasions";
import PrivateLabelStudio from "./PrivateLabelStudio";
import ShopTheLook from "./ShopTheLook";
import SuitAtelier from "./SuitAtelier";
import WholesaleJourney from "./WholesaleJourney";

/** Reports every observed element as on screen at once, so sections that wait to be near the viewport load. */
class OnScreenObserver {
	constructor(callback) {
		this.callback = callback;
	}
	observe(target) {
		this.callback([{ isIntersecting: true, target }], this);
	}
	unobserve() {}
	disconnect() {}
	takeRecords() {
		return [];
	}
}

beforeEach(() => vi.stubGlobal("IntersectionObserver", OnScreenObserver));
afterEach(() => vi.unstubAllGlobals());

const ok = (data) => ({ success: true, message: null, data });
const product = (slug, title, price) =>
	ok({
		slug,
		title,
		price,
		currency: "USD",
		images: [{ url: `http://localhost/${slug}.webp`, width: 800, height: 1000 }],
		fabric: { name: "Navy Twill", composition: "100% wool" },
	});
const LOOK_ROUTES = {
	"/products/navy-twill-two-piece-suit": product("navy-twill-two-piece-suit", "Navy Twill Two-Piece Suit", 79500),
	"/products/white-poplin-spread-collar-shirt": product("white-poplin-spread-collar-shirt", "White Poplin Shirt", 12500),
	"/products/grenadine-silk-tie": product("grenadine-silk-tie", "Grenadine Silk Tie", 9500),
	"/products/medallion-silk-pocket-square": product("medallion-silk-pocket-square", "Medallion Pocket Square", 6500),
};

describe("Shop the look", () => {
	it("names and prices each catalogue piece, and moves the detail with the hotspots", async () => {
		stubApi(LOOK_ROUTES);
		const user = userEvent.setup();
		renderWithProviders(<ShopTheLook />);

		const detail = await screen.findByTestId("home-look-detail");
		expect(detail).toHaveAttribute("data-slug", "navy-twill-two-piece-suit");
		expect(screen.getByTestId("home-look-price")).toHaveTextContent("$795");
		expect(within(screen.getByTestId("home-look-list")).getAllByRole("button")).toHaveLength(4);

		await user.click(screen.getByTestId("home-look-spot-white-poplin-spread-collar-shirt"));
		expect(detail).toHaveAttribute("data-slug", "white-poplin-spread-collar-shirt");
		expect(screen.getByTestId("home-look-price")).toHaveTextContent("$125");
		expect(screen.getByTestId("home-look-link")).toHaveAttribute("href", "/products/white-poplin-spread-collar-shirt");

		const unspotted = LOOK.pieces.filter((p) => !LOOK.photoSpots?.[p.slug]).map((p) => p.slug);
		for (const slug of unspotted) expect(screen.queryByTestId(`home-look-spot-${slug}`)).not.toBeInTheDocument();
		await user.click(screen.getByTestId("home-look-item-medallion-silk-pocket-square"));
		expect(detail).toHaveAttribute("data-slug", "medallion-silk-pocket-square");
		expect(screen.getByTestId("home-look-picture")).toHaveAttribute("data-media", "photo");
		expect(screen.getByTestId("home-look")).toHaveTextContent(/styling inspiration/i);
		expect(screen.getByTestId("home-look-picture")).toHaveTextContent("Photo: Benjamin R. / Unsplash");
	});

	it("leaves out a piece the catalogue no longer has", async () => {
		stubApi({ ...LOOK_ROUTES, "/products/grenadine-silk-tie": serverError });
		renderWithProviders(<ShopTheLook />);
		await screen.findByTestId("home-look-detail");
		expect(screen.queryByTestId("home-look-item-grenadine-silk-tie")).not.toBeInTheDocument();
		expect(screen.queryByTestId("home-look-spot-grenadine-silk-tie")).not.toBeInTheDocument();
		expect(within(screen.getByTestId("home-look-list")).getAllByRole("button")).toHaveLength(3);
	});

	it("offers a retry when no piece can be loaded", async () => {
		let fail = true;
		const routes = Object.fromEntries(
			Object.entries(LOOK_ROUTES).map(([path, body]) => [path, () => (fail ? serverError() : jsonResponse(body))]),
		);
		stubApi(routes);
		renderWithProviders(<ShopTheLook />);
		const error = await screen.findByTestId("home-look-error");
		fail = false;
		await userEvent.setup().click(within(error).getByRole("button", { name: "Try again" }));
		expect(await screen.findByTestId("home-look-detail")).toBeInTheDocument();
	});
});

/** The Atelier with the page's shared cloth, and a stand-in quote page to land on. */
function AtelierPage() {
	const [cloth, setCloth] = useState(/** @type {string | undefined} */ (undefined));
	return (
		<Routes>
			<Route path="/" element={<SuitAtelier cloth={cloth} onCloth={setCloth} />} />
			<Route path="/quote" element={<p>Quote builder</p>} />
		</Routes>
	);
}

describe("Digital suit atelier", () => {
	it("draws each choice and carries the whole design into the Studio", async () => {
		stubApi();
		const user = userEvent.setup();
		renderWithProviders(<AtelierPage />);
		const stage = screen.getByTestId("home-atelier-stage");

		await user.click(await screen.findByTestId("atelier-swatch-charcoal-flannel"));
		await user.click(screen.getByTestId("atelier-lapel-peak"));
		expect(stage).toHaveAttribute("data-fabric", "charcoal-flannel");
		expect(stage).toHaveAttribute("data-lapel", "peak");

		await user.click(screen.getByTestId("atelier-lining-burgundy"));
		expect(stage).toHaveAttribute("data-lining", "burgundy");
		expect(screen.getByTestId("atelier-view-inside")).toHaveAttribute("data-checked", "true");

		const params = new URLSearchParams(screen.getByTestId("atelier-studio").getAttribute("href")?.split("?")[1]);
		expect(params.get("fabric")).toBe("charcoal-flannel");
		expect(params.get("lapel")).toBe("peak");
		expect(params.get("lining")).toBe("burgundy");
		expect(params.get("view")).toBe("front");
	});

	it("adds the design to the wholesale request and opens the sizes step", async () => {
		stubApi();
		const user = userEvent.setup();
		const { store } = renderWithProviders(<AtelierPage />);
		await screen.findByTestId("atelier-swatch-navy-twill");
		await user.click(screen.getByTestId("atelier-quote"));

		expect(await screen.findByText("Quote builder")).toBeInTheDocument();
		const [line] = store.getState().quote.draft.lines;
		expect(line).toMatchObject({ categorySlug: "suits", fabricSlug: "navy-twill", source: "studio" });
		expect(line.customisation.privateLabel).toBeNull();
	});
});

describe("Fabric library", () => {
	it("shows the most-used cloths first and links samples, the Studio and the library", async () => {
		const fetchMock = stubApi();
		const user = userEvent.setup();
		renderWithProviders(<FabricLibrary />);

		await screen.findByTestId("home-fabric-detail");
		const buttons = screen.getAllByRole("button").filter((b) => b.hasAttribute("aria-pressed"));
		expect(buttons.map((b) => b.dataset.testid)).toEqual(["home-fabric-charcoal-flannel", "home-fabric-navy-twill"]);
		expect(screen.getByTestId("home-fabric-detail")).toHaveAttribute("data-slug", "charcoal-flannel");

		await user.click(screen.getByTestId("home-fabric-navy-twill"));
		expect(screen.getByTestId("home-fabric-detail")).toHaveAttribute("data-slug", "navy-twill");
		expect(screen.getByTestId("home-fabric-sample")).toHaveAttribute("href", "/quote?type=samples&sample=navy-twill");
		expect(screen.getByTestId("home-fabric-design")).toHaveAttribute("href", "/suit-studio?fabric=navy-twill");
		expect(screen.getByTestId("home-fabric-more")).toHaveAttribute("href", "/fabrics/navy-twill");
		expect(screen.getByTestId("home-fabric-all")).toHaveAttribute("href", "/fabrics");
		expect(fetchMock.mock.calls.map(([req]) => new URL(req.url).search)).toEqual(["?limit=12"]);
	});

	it("hides itself when the library is empty or fails", async () => {
		const fetchMock = stubApi({ "/fabrics": serverError });
		renderWithProviders(<FabricLibrary />);
		await vi.waitFor(() => expect(fetchMock).toHaveBeenCalled());
		await vi.waitFor(() => expect(screen.queryByTestId("home-fabric-library")).not.toBeInTheDocument());
	});
});

describe("Private label", () => {
	it("shows the typed brand in the preview without sending it anywhere", async () => {
		const fetchMock = stubApi();
		const user = userEvent.setup();
		renderWithProviders(<PrivateLabelStudio />);

		await user.type(screen.getByTestId("home-label-brand"), "Hartley & Sons <b>");
		expect(screen.getByTestId("home-label-preview")).toHaveAttribute("data-brand", "Hartley & Sons b");
		await user.click(screen.getByTestId("home-label-packaging-gift-box"));
		expect(screen.getByTestId("home-label-quote")).toHaveAttribute("href", "/quote");
		expect(screen.getByTestId("home-label-more")).toHaveAttribute("href", "/private-label");
		expect(fetchMock).not.toHaveBeenCalled();
	});
});

describe("Shop by occasion", () => {
	it("opens existing collections and categories, and hides occasions with nothing in them", async () => {
		stubApi({
			"/categories": ok([
				{ slug: "solids", name: "Solids", image: null, productCount: 6 },
				{ slug: "evening", name: "Evening", image: null, productCount: 0 },
			]),
			"/collections": ok([{ slug: "the-wedding-edit", name: "The Wedding Edit", heroImage: null, productCount: 17 }]),
		});
		renderWithProviders(<Occasions />);

		const wedding = await screen.findByTestId("home-occasion-wedding");
		expect(wedding).toHaveAttribute("href", "/collections/the-wedding-edit");
		expect(wedding).toHaveTextContent("17 pieces");
		expect(screen.getByTestId("home-occasion-essentials")).toHaveAttribute("href", "/category/solids");
		for (const missing of ["business", "evening", "everyday"]) {
			expect(screen.queryByTestId(`home-occasion-${missing}`)).not.toBeInTheDocument();
		}
		expect(screen.getByTestId("home-occasions-all")).toHaveAttribute("href", "/products");
	});

	it("offers a retry when the catalogue cannot be loaded", async () => {
		let fail = true;
		stubApi({
			"/categories": () => (fail ? serverError() : jsonResponse(DEFAULT_ROUTES["/categories"])),
			"/collections": () => (fail ? serverError() : jsonResponse(DEFAULT_ROUTES["/collections"])),
		});
		renderWithProviders(<Occasions />);
		const error = await screen.findByTestId("home-occasions-error");
		fail = false;
		await userEvent.setup().click(within(error).getByRole("button", { name: "Try again" }));
		expect(await screen.findByTestId("home-occasion-wedding")).toBeInTheDocument();
	});
});

describe("Wholesale journey", () => {
	it("shows every stage in order, links only the ones the prototype runs, and marks the rest as upcoming", () => {
		renderWithProviders(<WholesaleJourney />);
		const stages = within(screen.getByTestId("home-journey-stages")).getAllByRole("listitem");
		expect(stages.map((s) => s.dataset.testid)).toEqual(WHOLESALE_JOURNEY.map((s) => `home-journey-stage-${s.key}`));

		for (const stage of WHOLESALE_JOURNEY) {
			const item = screen.getByTestId(`home-journey-stage-${stage.key}`);
			expect(item).toHaveAttribute("data-available", String(stage.available));
			expect(within(item).getByRole("heading", { name: stage.title })).toBeInTheDocument();
			if (stage.available) {
				expect(within(item).getByRole("link")).toHaveAttribute("href", stage.cta.to);
				expect(item).toHaveTextContent("Available now");
			} else {
				expect(within(item).queryByRole("link")).not.toBeInTheDocument();
				expect(screen.getByTestId(`home-journey-upcoming-${stage.key}`)).toHaveTextContent(/coming with/i);
				expect(item).toHaveTextContent("Upcoming");
			}
		}
		expect(WHOLESALE_JOURNEY.filter((s) => s.available).map((s) => s.cta.to)).toEqual([
			"/wholesale",
			"/suit-studio",
			"/quote",
		]);
		expect(screen.getByTestId("home-journey-beam")).toBeInTheDocument();
	});
});

describe("Perfect fit", () => {
	it("maps each cut to the Studio and to the catalogue's own fit names", async () => {
		const user = userEvent.setup();
		renderWithProviders(<FitGuide />);
		const expected = { slim: "slim", modern: "regular", classic: "classic" };
		for (const [cut, catalogueFit] of Object.entries(expected)) {
			await user.click(screen.getByTestId(`home-fit-${cut}`));
			expect(screen.getByTestId("home-fit-detail")).toHaveAttribute("data-fit", cut);
			expect(screen.getByTestId("home-fit-studio")).toHaveAttribute("href", `/suit-studio?fit=${cut}`);
			expect(screen.getByTestId("home-fit-shop")).toHaveAttribute("href", `/products?fit=${catalogueFit}`);
		}
		expect(screen.getByTestId("home-fit")).toHaveTextContent(/not a virtual fitting/i);
	});
});

describe("Final invitation", () => {
	it("offers the four ways to begin", () => {
		renderWithProviders(<FinalInvitation />);
		expect(screen.getByTestId("home-final-quote")).toHaveAttribute("href", "/quote");
		expect(screen.getByTestId("home-final-private-label")).toHaveAttribute("href", "/private-label");
		expect(screen.getByTestId("home-final-samples")).toHaveAttribute("href", "/quote?type=samples");
		expect(screen.getByTestId("home-final-retail")).toHaveAttribute("href", "/products");
	});
});

describe("From fabric to lifestyle", () => {
	it("starts halfway, follows the slider and the pointer, and credits the one photograph", () => {
		renderWithProviders(<ClothReveal />);
		const frame = screen.getByTestId("home-cloth-reveal-frame");
		const cloth = screen.getByTestId("home-cloth-reveal-cloth");
		expect(frame).toHaveAttribute("data-position", "50");
		expect(cloth).toHaveStyle({ clipPath: "inset(0 50% 0 0)" });

		const slider = screen.getByRole("slider", { name: /cloth or more of the suit/i });
		fireEvent.change(slider, { target: { value: "48" } });
		expect(frame).toHaveAttribute("data-position", "48");
		expect(cloth).toHaveStyle({ clipPath: "inset(0 52% 0 0)" });

		frame.getBoundingClientRect = () => ({
			left: 100,
			width: 400,
			top: 0,
			height: 500,
			right: 500,
			bottom: 500,
			x: 100,
			y: 0,
		});
		fireEvent.pointerDown(frame, { clientX: 400, pointerId: 1 });
		expect(frame).toHaveAttribute("data-position", "75");
		fireEvent.pointerMove(frame, { clientX: 900, pointerId: 1 });
		expect(frame).toHaveAttribute("data-position", "100");
		fireEvent.pointerUp(frame, { pointerId: 1 });
		fireEvent.pointerMove(frame, { clientX: 100, pointerId: 1 });
		expect(frame).toHaveAttribute("data-position", "100");

		expect(screen.getByRole("img", { name: /close-up of a blue windowpane/i })).toBeInTheDocument();
		expect(screen.getByRole("img", { name: /three-piece suit worn/i })).toBeInTheDocument();
		expect(frame).toHaveTextContent("Licensed photography · Photo: Benjamin R. / Unsplash");
		expect(screen.getByTestId("home-cloth-reveal")).toHaveTextContent(/same photograph/i);
		expect(screen.getByTestId("home-cloth-reveal-fabrics")).toHaveAttribute("href", "/fabrics");
		expect(screen.getByTestId("home-cloth-reveal-studio")).toHaveAttribute("href", "/suit-studio");
	});
});

const summary = (slug, title) => ({
	slug,
	title,
	category: { slug: "solids", name: "Solids" },
	price: 52500,
	compareAtPrice: null,
	currency: "USD",
	isNew: true,
	isOnSale: false,
	availability: "in_stock",
	swatches: [],
	images: [{ url: `http://localhost/${slug}.webp`, alt: title, width: 1200, height: 1500 }],
});
const PAGE = (rows) => ({
	success: true,
	message: null,
	data: rows,
	meta: { page: 1, limit: 10, total: rows.length, totalPages: 1 },
});

describe("New this season", () => {
	it("lists the newest pieces, numbered, with a link to everything new", async () => {
		const fetchMock = stubApi({
			"/products": PAGE([summary("navy-blazer", "Navy Blazer"), summary("grey-suit", "Grey Suit")]),
		});
		renderWithProviders(<NewThisSeason />);
		const rail = await screen.findByRole("list", { name: "Newest pieces" });
		expect(await within(rail).findByRole("link", { name: "Navy Blazer" })).toHaveAttribute("href", "/products/navy-blazer");
		expect(within(rail).getAllByRole("listitem")).toHaveLength(2);
		expect(rail).toHaveTextContent("01");
		expect(screen.getByRole("link", { name: "See everything new" })).toHaveAttribute("href", "/products?sort=newest");
		expect(screen.getByRole("button", { name: "Next pieces" })).toBeInTheDocument();
		const url = new URL(/** @type {Request} */ (fetchMock.mock.calls.at(-1)[0]).url);
		expect(url.searchParams.get("sort")).toBe("newest");
	});

	it("disappears when there is nothing new or the request fails", async () => {
		stubApi({ "/products": PAGE([]) });
		const { unmount } = renderWithProviders(<NewThisSeason />);
		await vi.waitFor(() => expect(screen.queryByTestId("home-new-season")).not.toBeInTheDocument());
		unmount();
		stubApi({ "/products": serverError });
		renderWithProviders(<NewThisSeason />);
		await vi.waitFor(() => expect(screen.queryByTestId("home-new-season")).not.toBeInTheDocument());
	});
});

describe("Brand", () => {
	it("states the brand idea, labels the demo names as fictional and leads to private label", () => {
		renderWithProviders(<BrandWall />);
		const section = screen.getByTestId("home-brand");
		expect(screen.getByTestId("home-brand-statement")).toHaveTextContent(MANIFESTO);
		expect(screen.getByTestId("home-brand-labels")).toHaveAttribute("aria-hidden", "true");
		for (const l of DEMO_LABELS) expect(screen.getByTestId("home-brand-labels")).toHaveTextContent(l.name);
		expect(section).toHaveTextContent(/fictional demo labels/i);
		expect(section).toHaveTextContent(/none of them is a client/i);
		expect(screen.getByTestId("home-brand-cta")).toHaveAttribute("href", "/private-label");
	});
});

const post = (slug, title, tag) => ({
	slug,
	title,
	excerpt: `${title} excerpt.`,
	coverImage: null,
	tags: [tag],
	author: "Demo",
	readingMinutes: 4,
	publishedAt: "2026-12-01T10:00:00.000Z",
});
const POSTS = [post("one", "First post", "Fabric"), post("two", "Second post", "Fit"), post("three", "Third post", "Care")];

describe("Journal", () => {
	it("shows the newest post large and the rest beside it, each linking to its article", async () => {
		stubApi({ "/journal": PAGE(POSTS) });
		renderWithProviders(<HomeJournal />);
		expect(await screen.findByRole("link", { name: "First post" })).toHaveAttribute("href", "/journal/one");
		expect(screen.getByRole("link", { name: "Third post" })).toHaveAttribute("href", "/journal/three");
		expect(screen.getByTestId("home-journal-one")).toHaveTextContent("4 min read");
		expect(screen.getByTestId("home-journal-two")).toHaveTextContent("Fit");
		expect(screen.getByTestId("home-journal-all")).toHaveAttribute("href", "/journal");
	});

	it("disappears when nothing is published", async () => {
		stubApi({ "/journal": PAGE([]) });
		renderWithProviders(<HomeJournal />);
		await vi.waitFor(() => expect(screen.queryByTestId("home-journal")).not.toBeInTheDocument());
	});
});

describe("Newsletter", () => {
	it("sends the address with its source and turns the card to the thank-you side", async () => {
		const user = userEvent.setup();
		const fetchMock = stubApi({ "/newsletter": { success: true, message: "Thank you. You are on the list.", data: null } });
		renderWithProviders(<HomeNewsletter />);
		expect(screen.getByTestId("home-newsletter")).toHaveTextContent(/no emails are sent/i);
		await user.type(screen.getByTestId("home-newsletter-card-email"), "buyer@example.com");
		await user.click(screen.getByTestId("home-newsletter-card-submit"));
		expect(await screen.findByText("Thank you.")).toBeInTheDocument();
		const request = /** @type {Request} */ (fetchMock.mock.calls.at(-1)[0]);
		expect(request.method).toBe("POST");
		expect(await request.json()).toEqual({ email: "buyer@example.com", source: "home" });
	});

	it("shows the server's field error and clears it as the address is corrected", async () => {
		const user = userEvent.setup();
		stubApi({
			"/newsletter": () =>
				jsonResponse(
					{ success: false, message: "Validation failed", errors: { email: ["Enter a valid email address"] } },
					422,
				),
		});
		renderWithProviders(<HomeNewsletter />);
		const input = screen.getByTestId("home-newsletter-card-email");
		await user.type(input, "nope");
		await user.click(screen.getByTestId("home-newsletter-card-submit"));
		await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("Enter a valid email address"));
		expect(input).toHaveAttribute("aria-invalid", "true");
		await user.type(input, "@example.com");
		expect(screen.getByRole("alert")).toBeEmptyDOMElement();
		expect(screen.queryByText("Thank you.")).not.toBeInTheDocument();
	});
});

describe("Lookbook", () => {
	it("shows every look, credited, and narrows to one occasion", async () => {
		renderWithProviders(<Lookbook />);
		const tiles = () => screen.getAllByTestId(/^home-lookbook-item-/);
		expect(tiles()).toHaveLength(LOOKBOOK.length);
		expect(screen.getAllByText(/Unsplash/).length).toBeGreaterThanOrEqual(LOOKBOOK.length);

		await userEvent.click(screen.getByTestId("home-lookbook-filter-evening"));
		expect(screen.getByTestId("home-lookbook-filter-evening")).toHaveAttribute("aria-pressed", "true");
		const evening = LOOKBOOK.filter((l) => l.occasion === "evening");
		await vi.waitFor(() => expect(tiles()).toHaveLength(evening.length));
	});

	it("opens a look full screen, steps through with the arrows, and closes on Esc", async () => {
		renderWithProviders(<Lookbook />);
		await userEvent.click(screen.getByTestId(`home-lookbook-item-${LOOKBOOK[0].slot}`));
		const box = screen.getByTestId("lookbook-lightbox");
		expect(within(box).getByRole("heading", { name: LOOKBOOK[0].title })).toBeInTheDocument();
		expect(screen.getByTestId("lookbook-counter")).toHaveTextContent(`01 / ${LOOKBOOK.length}`);

		await userEvent.keyboard("{ArrowLeft}");
		expect(screen.getByTestId("lookbook-counter")).toHaveTextContent(`${LOOKBOOK.length} / ${LOOKBOOK.length}`);
		await userEvent.click(screen.getByTestId("lookbook-next"));
		expect(screen.getByTestId("lookbook-counter")).toHaveTextContent(`01 / ${LOOKBOOK.length}`);

		await userEvent.keyboard("{Escape}");
		expect(screen.queryByTestId("lookbook-lightbox")).not.toBeInTheDocument();
		expect(screen.getByTestId(`home-lookbook-item-${LOOKBOOK[0].slot}`)).toHaveFocus();
	});
});

describe("Factory and campus", () => {
	it("labels every photograph as licensed stock and says it is not the owner's premises", () => {
		renderWithProviders(<FactoryCampus />);
		const section = screen.getByTestId("home-factory");
		expect(screen.getByTestId("home-factory-note")).toHaveTextContent("Not Advance Suite's premises");
		const photos = section.querySelectorAll('[data-media="photo"]');
		expect(photos).toHaveLength(2 + FACTORY.moments.length + 1);
		for (const p of photos) expect(p).toHaveTextContent(/Licensed photography · Photo: .+ \/ Unsplash/);
		expect(screen.getByRole("heading", { name: FACTORY.title })).toBeInTheDocument();
	});
});
