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

	test("Final invitation: four ways to begin", async ({ page }) => {
		await page.goto("/");
		await reach(page, "home-final");
		await expect(page.getByTestId("home-final-quote")).toHaveAttribute("href", "/quote");
		await expect(page.getByTestId("home-final-samples")).toHaveAttribute("href", "/quote?type=samples");
		await page.getByTestId("home-final-private-label").click();
		await expect(page).toHaveURL(/\/private-label$/);
	});
});

test.describe("Home page layout", () => {
	for (const width of [375, 390, 768, 1440, 1920]) {
		test(`has no sideways scroll at ${width}px`, async ({ page, isMobile }) => {
			test.skip(isMobile, "widths are set here, once, on the desktop project");
			await page.setViewportSize({ width, height: 900 });
			await page.goto("/");
			await reach(page, "home-final");
			for (const id of ["home-look", "home-atelier", "home-craft", "home-occasions", "home-fit", "home-final"]) {
				await page.getByTestId(id).scrollIntoViewIfNeeded();
			}
			const overflow = await page.evaluate(
				() => document.documentElement.scrollWidth - document.documentElement.clientWidth,
			);
			expect(overflow).toBeLessThanOrEqual(0);
		});
	}
});
