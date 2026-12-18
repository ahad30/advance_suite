import { expect, test } from "./fixtures";

/** Scrolls a home section into view; the sections below the hero are built lazily, so this also waits for it. */
async function reach(page, testId) {
	const section = page.getByTestId(testId);
	await section.scrollIntoViewIfNeeded();
	await expect(section).toBeVisible();
	return section;
}

test.describe("Home sections", () => {
	test("Shop the Look: a hotspot shows the piece, and its link opens the product", async ({ page }) => {
		await page.goto("/");
		await reach(page, "home-look");
		await expect(page.getByTestId("home-look-detail")).toHaveAttribute("data-slug", "navy-twill-two-piece-suit");
		await expect(page.getByTestId("home-look-picture")).toHaveAttribute("data-media", "photo");
		await expect(page.getByTestId("home-look")).toContainText(/styling inspiration/i);

		await page.getByTestId("home-look-spot-grenadine-silk-tie").click();
		await expect(page.getByTestId("home-look-detail")).toHaveAttribute("data-slug", "grenadine-silk-tie");
		await expect(page.getByTestId("home-look-price")).toHaveText(/\$\d+/);
		await page.getByTestId("home-look-link").click();
		await expect(page).toHaveURL(/\/products\/grenadine-silk-tie$/);
		await expect(page.getByRole("heading", { level: 1 })).toContainText(/Grenadine/i);
	});

	test("Atelier: the chosen design opens in the Suit Studio as drawn", async ({ page }) => {
		await page.goto("/");
		await reach(page, "home-atelier");
		await page.getByTestId("atelier-swatch-charcoal-flannel").click();
		await page.getByTestId("atelier-lapel-peak").click();
		const stage = page.getByTestId("home-atelier-stage");
		await expect(stage).toHaveAttribute("data-fabric", "charcoal-flannel");
		await expect(stage).toHaveAttribute("data-lapel", "peak");

		await page.getByTestId("atelier-studio").click();
		await expect(page).toHaveURL(/\/suit-studio\?.*fabric=charcoal-flannel/);
		const preview = page.getByTestId("studio-preview").locator("visible=true").first();
		await expect(preview).toHaveAttribute("data-fabric", "charcoal-flannel");
		await expect(preview).toHaveAttribute("data-lapel", "peak");
	});

	test("Atelier: the design goes into a wholesale request at the sizes step", async ({ page }) => {
		await page.goto("/");
		await reach(page, "home-atelier");
		await page.getByTestId("atelier-lining-burgundy").click();
		await expect(page.getByTestId("home-atelier-stage")).toHaveAttribute("data-lining", "burgundy");
		await page.getByTestId("atelier-quote").click();
		//? the quote builder tidies ?step=sizes away once it has opened on that step
		await expect(page).toHaveURL(/\/quote(\?step=sizes)?$/);
		await expect(page.getByTestId("quote-step-title")).toHaveText("Sizes and quantities");
		await expect(page.getByTestId("quote-line-0-sizes-input-40R")).toBeVisible();
	});

	test("Fabric library: a cloth's sample request lands on the samples form", async ({ page }) => {
		await page.goto("/");
		await reach(page, "home-fabric-library");
		const detail = page.getByTestId("home-fabric-detail");
		const first = await detail.getAttribute("data-slug");
		const other = page.locator('[data-testid^="home-fabric-"][aria-pressed="false"]').first();
		await other.click();
		await expect(detail).not.toHaveAttribute("data-slug", first ?? "");
		const slug = await detail.getAttribute("data-slug");
		await expect(page.getByTestId("home-fabric-sample")).toHaveAttribute("href", `/quote?type=samples&sample=${slug}`);
		await page.getByTestId("home-fabric-sample").click();
		await expect(page.getByTestId("quote-step-title")).toHaveText("Cloths to sample");
	});

	test("From fabric to lifestyle: drag, tap or use the arrow keys to move between cloth and suit", async ({ page }) => {
		await page.goto("/");
		const section = await reach(page, "home-cloth-reveal");
		const frame = page.getByTestId("home-cloth-reveal-frame");
		await expect(frame).toHaveAttribute("data-position", "50");
		await expect(section.getByRole("img")).toHaveCount(2);
		for (const img of await section.getByRole("img").all()) {
			await img.scrollIntoViewIfNeeded();
			await expect.poll(() => img.evaluate((el) => el.complete && el.naturalWidth > 0)).toBe(true);
		}

		const box = await frame.boundingBox();
		const y = box.y + box.height / 2;
		await page.mouse.move(box.x + box.width * 0.5, y);
		await page.mouse.down();
		await page.mouse.move(box.x + box.width * 0.2, y, { steps: 6 });
		await page.mouse.up();
		await expect(frame).toHaveAttribute("data-position", "20");
		await expect(page.getByTestId("home-cloth-reveal-cloth")).toHaveCSS("clip-path", "inset(0px 80% 0px 0px)");

		await page.getByTestId("home-cloth-reveal-slider").focus();
		await page.keyboard.press("ArrowRight");
		await page.keyboard.press("ArrowRight");
		await expect(frame).toHaveAttribute("data-position", "22");
		await page.keyboard.press("End");
		await expect(frame).toHaveAttribute("data-position", "100");
	});

	test("Private label: the brand name shows in the preview and is never sent", async ({ page }) => {
		const sent = [];
		page.on("request", (req) => {
			if (`${req.url()} ${req.postData() ?? ""}`.includes("Hartley")) sent.push(req.url());
		});
		await page.goto("/");
		await reach(page, "home-private-label");
		await page.getByTestId("home-label-brand").fill("Hartley & Sons");
		await expect(page.getByTestId("home-label-preview")).toHaveAttribute("data-brand", "Hartley & Sons");
		await expect(page.getByTestId("home-label-preview")).toContainText(/Hartley & Sons/i);
		await page.getByTestId("home-label-style-woven-navy").click();
		await page.getByTestId("home-label-packaging-gift-box").click();
		expect(sent).toEqual([]);
	});

	test("Shop by occasion: every tile opens a page with pieces in it", async ({ page }) => {
		await page.goto("/");
		await reach(page, "home-occasions");
		const tiles = page.locator('[data-testid^="home-occasion-"]:not([data-testid$="-error"]):not([data-testid$="-all"])');
		await expect(tiles.first()).toBeVisible();
		const count = await tiles.count();
		expect(count).toBeGreaterThan(0);
		for (let i = 0; i < count; i++) {
			await expect(tiles.nth(i)).toHaveAttribute("href", /^\/(collections|category)\/[a-z-]+$/);
			await expect(tiles.nth(i)).toContainText(/[1-9]\d* pieces?/);
		}
		await page.getByTestId("home-occasion-wedding").click();
		await expect(page).toHaveURL(/\/collections\/the-wedding-edit$/);
		await expect(page.getByTestId("products-grid").locator("article").first()).toBeVisible();
	});

	test("Wholesale journey: upcoming stages are marked and have no link", async ({ page }) => {
		await page.goto("/");
		await reach(page, "home-wholesale-journey");
		await expect(page.getByTestId("home-journey-cta-request")).toHaveAttribute("href", "/quote");

		for (const key of ["review", "confirm", "follow"]) {
			const stage = page.getByTestId(`home-journey-stage-${key}`);
			await stage.scrollIntoViewIfNeeded();
			await expect(stage).toHaveAttribute("data-available", "false");
			await expect(page.getByTestId(`home-journey-upcoming-${key}`)).toContainText(/Coming with/);
			await expect(stage.getByRole("link")).toHaveCount(0);
		}
		await page.getByTestId("home-journey-cta-request").click();
		await expect(page).toHaveURL(/\/quote$/);
	});

	test("Perfect fit: works from the keyboard and carries the cut into the Studio", async ({ page }) => {
		await page.goto("/");
		await reach(page, "home-fit");
		await page.getByTestId("home-fit-classic").focus();
		await page.keyboard.press("Enter");
		await expect(page.getByTestId("home-fit-detail")).toHaveAttribute("data-fit", "classic");
		await page.getByTestId("home-fit-slim").focus();
		await page.keyboard.press("Space");
		await expect(page.getByTestId("home-fit-shop")).toHaveAttribute("href", "/products?fit=slim");
		await page.getByTestId("home-fit-studio").click();
		//? the Studio writes its whole configuration into the address, so only the cut is checked
		await expect(page).toHaveURL(/\/suit-studio\?.*\bfit=slim\b/);
	});

	test("From fabric to fashion: the stage follows the scroll on wide screens, even with reduced motion", async ({
		page,
		isMobile,
	}) => {
		test.skip(isMobile, "phones show every stage's picture inline instead");
		await page.emulateMedia({ reducedMotion: "reduce" });
		await page.goto("/");
		const craft = await reach(page, "home-craft");
		await expect(page.getByTestId("home-craft-note")).toContainText("Illustrative concept");
		for (const key of ["pattern", "construction", "finished"]) {
			await page.getByTestId(`home-craft-step-${key}`).evaluate((el) => el.scrollIntoView({ block: "center" }));
			await expect(craft).toHaveAttribute("data-active", key);
		}
	});

	test("New this season: the newest pieces drag sideways and open their product", async ({ page, isMobile }) => {
		await page.goto("/");
		await reach(page, "home-new-season");
		const rail = page.getByTestId("home-new-season-rail");
		await expect(rail.getByRole("listitem").first().getByRole("link")).toBeVisible();
		const start = await rail.evaluate((el) => el.scrollLeft);
		if (isMobile) {
			await page.getByTestId("home-new-season-next").click();
		} else {
			const box = await rail.boundingBox();
			await page.mouse.move(box.x + box.width * 0.7, box.y + box.height / 2);
			await page.mouse.down();
			await page.mouse.move(box.x + box.width * 0.3, box.y + box.height / 2, { steps: 8 });
			await page.mouse.up();
		}
		await expect.poll(() => rail.evaluate((el) => el.scrollLeft)).toBeGreaterThan(start);
		await expect(page).toHaveURL(/\/$/);
		const first = rail.getByRole("listitem").nth(1).getByRole("link");
		const href = await first.getAttribute("href");
		await first.click();
		await expect(page).toHaveURL(new RegExp(`${href}$`));
	});

	test("Brand: the demo labels are marked as fictional and lead to private label", async ({ page }) => {
		await page.goto("/");
		const section = await reach(page, "home-brand");
		await expect(section).toContainText("None of them is a client");
		await page.getByTestId("home-brand-cta").click();
		await expect(page).toHaveURL(/\/private-label$/);
	});

	test("Journal: a post opens as an article, and the list filters by subject", async ({ page }) => {
		await page.goto("/");
		const section = await reach(page, "home-journal");
		const link = section.getByRole("article").first().getByRole("link");
		const title = await link.textContent();
		await link.click();
		await expect(page.getByRole("heading", { level: 1 })).toHaveText(title ?? "");
		await expect(page.getByTestId("journal-article")).toContainText("Demo article");
		await page.getByRole("link", { name: "Journal", exact: true }).first().click();
		await expect(page).toHaveURL(/\/journal$/);
		const cards = page.locator("[data-testid^=journal-card-]");
		await expect(cards.first()).toBeVisible();
		const all = await cards.count();
		await page.getByTestId("journal-tag-fabric").click();
		await expect(page.getByTestId("journal-tag-fabric")).toHaveAttribute("aria-pressed", "true");
		const fabric = await cards.count();
		expect(fabric).toBeGreaterThan(0);
		expect(fabric).toBeLessThan(all);
	});

	test("Newsletter: a bad address is refused, a good one turns the card over", async ({ page }) => {
		await page.goto("/");
		await reach(page, "home-newsletter");
		await page.getByTestId("home-newsletter-card-email").fill("not-an-address");
		await page.getByTestId("home-newsletter-card-submit").click();
		await expect(page.getByTestId("home-newsletter-card").getByRole("alert")).toHaveText("Enter a valid email address");
		//? the browser logs the expected 422 as a console error
		page.problems.length = 0;
		//? writes one row to the local dev database, like the quote tests do
		await page.getByTestId("home-newsletter-card-email").fill(`e2e-${Date.now()}@example.test`);
		await page.getByTestId("home-newsletter-card-submit").click();
		await expect(page.getByTestId("home-newsletter-card-done")).toContainText("Thank you.");
	});

	test("Final invitation: four ways to begin", async ({ page }) => {
		await page.goto("/");
		await reach(page, "home-final");
		await expect(page.getByTestId("home-final-quote")).toHaveAttribute("href", "/quote");
		await expect(page.getByTestId("home-final-samples")).toHaveAttribute("href", "/quote?type=samples");
		await page.getByTestId("home-final-private-label").click();
		await expect(page).toHaveURL(/\/private-label$/);
	});
});

test.describe("Home gallery and factory", () => {
	test("Lookbook: a filter narrows the mosaic, and a look opens full screen and steps on", async ({ page }) => {
		await page.goto("/");
		await reach(page, "home-lookbook");
		const tiles = page.locator('[data-testid^="home-lookbook-item-"]');
		await expect(tiles).toHaveCount(12);
		await page.getByTestId("home-lookbook-filter-wedding").click();
		await expect(page.getByTestId("home-lookbook-filter-wedding")).toHaveAttribute("aria-pressed", "true");
		await expect(tiles).toHaveCount(2);
		await tiles.first().click();
		const box = page.getByTestId("lookbook-lightbox");
		await expect(box).toBeVisible();
		await expect(page.getByTestId("lookbook-counter")).toHaveText("01 / 02");
		await page.keyboard.press("ArrowRight");
		await expect(page.getByTestId("lookbook-counter")).toHaveText("02 / 02");
		await page.getByTestId("lookbook-next").click();
		await expect(page.getByTestId("lookbook-counter")).toHaveText("01 / 02");
		await page.keyboard.press("Escape");
		await expect(box).toBeHidden();
		await expect(tiles.first()).toBeFocused();
	});

	test("Factory and campus: photographs load and are labelled as demo stock", async ({ page }) => {
		await page.goto("/");
		const section = await reach(page, "home-factory");
		await expect(page.getByTestId("home-factory-note")).toContainText("Not Advance Suite's premises");
		const photos = section.locator('[data-media="photo"]');
		await expect(photos).toHaveCount(6);
		await page.getByTestId("home-campus").scrollIntoViewIfNeeded();
		await expect
			.poll(() => section.locator("img").evaluateAll((imgs) => imgs.every((i) => i.complete && i.naturalWidth > 0)))
			.toBe(true);
	});
});

test.describe("Home page layout", () => {
	for (const width of [375, 390, 768, 1440, 1920]) {
		test(`has no sideways scroll at ${width}px`, async ({ page, isMobile }) => {
			test.skip(isMobile, "widths are set here, once, on the desktop project");
			await page.setViewportSize({ width, height: 900 });
			await page.goto("/");
			await reach(page, "home-final");
			for (const id of [
				"home-marquee",
				"home-look",
				"home-new-season",
				"home-lookbook",
				"home-atelier",
				"home-cloth-reveal",
				"home-craft",
				"home-factory",
				"home-brand",
				"home-occasions",
				"home-journal",
				"home-fit",
				"home-newsletter",
				"home-final",
			]) {
				await page.getByTestId(id).scrollIntoViewIfNeeded();
			}
			const overflow = await page.evaluate(
				() => document.documentElement.scrollWidth - document.documentElement.clientWidth,
			);
			expect(overflow).toBeLessThanOrEqual(0);
		});
	}
});
