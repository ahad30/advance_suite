import { expect, test } from "./fixtures";

const visible = (page, testId) => page.getByTestId(testId).locator("visible=true");
const activeSlide = (page) => page.getByTestId("home-hero");

/** Moves the mouse off the hero, so the hover hold does not pause autoplay. */
const leaveHero = (page) => page.mouse.move(2, 2);

test.describe("Home hero", () => {
	test("shows the wholesale offer and its quote button on first load", async ({ page }) => {
		await page.goto("/");
		await expect(activeSlide(page)).toHaveAttribute("data-active", "wholesale");
		await expect(page.getByRole("heading", { level: 1 })).toHaveText("Your Brand. Our Craft.");
		await expect(page.getByTestId("hero-quote")).toBeInViewport();
		await expect(page.getByTestId("hero-quote")).toHaveText(/Create your collection/i);
		await expect(page.getByTestId("hero-private-label")).toBeVisible();
		await expect(page.getByTestId("hero-controls")).toBeInViewport();
		await expect(page.getByTestId("hero-scene-wholesale").locator("[data-media]")).toHaveAttribute("data-media", "photo");
		await expect(page.getByTestId("hero-scene-wholesale")).toContainText(/Licensed photography · Photo: .+ \/ Unsplash/);
		await expect(page.getByTestId("hero-scene-wholesale").locator("img").first()).toHaveJSProperty("complete", true);
	});

	test("moves between slides with previous, next and the progress lines, and stops autoplay", async ({ page }) => {
		await page.goto("/");
		await expect(activeSlide(page)).toHaveAttribute("data-autoplay", "on");
		await page.getByTestId("hero-next").click();
		await expect(activeSlide(page)).toHaveAttribute("data-active", "retail");
		await expect(activeSlide(page)).toHaveAttribute("data-autoplay", "off");
		await expect(page.getByTestId("hero-shop")).toBeVisible();
		await expect(page.getByTestId("hero-quote")).toBeHidden();

		await page.getByTestId("hero-dot-2").click();
		await expect(activeSlide(page)).toHaveAttribute("data-active", "studio");
		await expect(page.getByTestId("hero-dot-2")).toHaveAttribute("aria-current", "true");
		await page.getByTestId("hero-next").click();
		await expect(activeSlide(page)).toHaveAttribute("data-active", "wholesale");
		await page.getByTestId("hero-prev").click();
		await expect(activeSlide(page)).toHaveAttribute("data-active", "studio");
	});

	test("autoplays every eight seconds, pauses, resumes and holds under the mouse", async ({ page }) => {
		await page.clock.install();
		await page.goto("/");
		await expect(page.getByTestId("home-hero")).toBeVisible();
		await leaveHero(page);
		await expect(activeSlide(page)).toHaveAttribute("data-playing", "true");
		await page.clock.runFor(8100);
		await expect(activeSlide(page)).toHaveAttribute("data-active", "retail");

		await page.getByTestId("hero-autoplay").click();
		await expect(page.getByTestId("hero-autoplay")).toHaveAttribute("aria-label", "Play slideshow");
		await leaveHero(page);
		await page.clock.runFor(20_000);
		await expect(activeSlide(page)).toHaveAttribute("data-active", "retail");

		await page.getByTestId("hero-autoplay").click();
		await expect(page.getByTestId("hero-autoplay")).toHaveAttribute("aria-label", "Pause slideshow");
		await page.getByTestId("hero-dot-0").hover();
		await expect(activeSlide(page)).toHaveAttribute("data-playing", "false");
		await page.clock.runFor(20_000);
		await expect(activeSlide(page)).toHaveAttribute("data-active", "retail");

		await leaveHero(page);
		await page.clock.runFor(8100);
		await expect(activeSlide(page)).toHaveAttribute("data-active", "studio");
	});

	test("a cloth swatch redraws the suit and carries the cloth into the Suit Studio", async ({ page }) => {
		await page.goto("/");
		await page.getByTestId("hero-dot-2").click();
		const stage = page.getByTestId("hero-stage");
		await expect(visible(page, "hero-swatch-navy-twill")).toHaveAttribute("data-checked", "true");
		await expect(stage).toHaveAttribute("data-fabric", "navy-twill");
		const before = await stage.screenshot();

		await visible(page, "hero-swatch-slate-windowpane").click();
		await expect(stage).toHaveAttribute("data-fabric", "slate-windowpane");
		await expect(stage.locator("svg[data-fabric]")).toHaveAttribute("data-fabric", "slate-windowpane");
		await expect(visible(page, "hero-showroom-selected")).toContainText("Slate Windowpane");
		await expect(visible(page, "hero-showroom-selected")).toContainText("g/m²");
		await expect(activeSlide(page)).toHaveAttribute("data-autoplay", "off");
		await page.waitForTimeout(700);
		expect(Buffer.compare(before, await stage.screenshot())).not.toBe(0);

		await page.getByTestId("hero-studio").click();
		await expect(page).toHaveURL(/\/suit-studio\?fabric=slate-windowpane(&|$)/);
		await expect(page.getByTestId("studio-preview")).toHaveAttribute("data-fabric", "slate-windowpane");
	});

	test("the showroom's quote button takes the chosen cloth to the quote builder", async ({ page }) => {
		await page.goto("/");
		await page.getByTestId("hero-dot-2").click();
		await visible(page, "hero-swatch-olive-herringbone").click();
		await page.getByTestId("hero-studio-quote").click();
		await expect(page).toHaveURL(/\/quote/);
		await expect(page.getByTestId("quote-step-title")).toBeVisible();
	});

	for (const [slide, testId, url] of [
		[0, "hero-quote", /\/quote$/],
		[0, "hero-private-label", /\/private-label$/],
		[1, "hero-shop", /\/products$/],
		[1, "hero-fabrics", /\/fabrics$/],
	]) {
		test(`${testId} opens its page`, async ({ page }) => {
			await page.goto("/");
			if (slide) await page.getByTestId(`hero-dot-${slide}`).click();
			await page.getByTestId(testId).click();
			await expect(page).toHaveURL(url);
			await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
		});
	}

	test("keyboard: arrows on the controls change the slide and hidden slides take no focus", async ({ page, isMobile }) => {
		test.skip(isMobile, "keyboard navigation is a desktop check");
		await page.goto("/");
		await page.getByTestId("hero-quote").focus();
		const reached = [];
		for (let i = 0; i < 8; i++) {
			await page.keyboard.press("Tab");
			reached.push(await page.evaluate(() => document.activeElement?.getAttribute("data-testid") ?? ""));
		}
		expect(reached).toContain("hero-private-label");
		expect(reached).toContain("hero-next");
		for (const hidden of ["hero-shop", "hero-fabrics", "hero-studio", "hero-studio-quote"])
			expect(reached).not.toContain(hidden);
		await expect(activeSlide(page)).toHaveAttribute("data-playing", "false");

		await page.getByTestId("hero-next").focus();
		await page.keyboard.press("ArrowRight");
		await expect(activeSlide(page)).toHaveAttribute("data-active", "retail");
		await page.keyboard.press("ArrowLeft");
		await expect(activeSlide(page)).toHaveAttribute("data-active", "wholesale");
		await page.keyboard.press("Enter");
		await expect(activeSlide(page)).toHaveAttribute("data-active", "retail");
	});

	test("mobile: swipes change the slide and the swatches sit with the suit", async ({ page, isMobile }) => {
		test.skip(!isMobile, "touch layout");
		await page.goto("/");
		const swipe = async (from, to) => {
			const hero = page.getByTestId("hero-scenes");
			const box = await hero.boundingBox();
			const y = box.y + box.height / 3;
			await hero.dispatchEvent("pointerdown", { pointerType: "touch", clientX: from, clientY: y, isPrimary: true });
			await hero.dispatchEvent("pointerup", { pointerType: "touch", clientX: to, clientY: y + 6, isPrimary: true });
		};
		await swipe(300, 80);
		await expect(activeSlide(page)).toHaveAttribute("data-active", "retail");
		await swipe(80, 300);
		await expect(activeSlide(page)).toHaveAttribute("data-active", "wholesale");
		await swipe(200, 190);
		await expect(activeSlide(page)).toHaveAttribute("data-active", "wholesale");

		await page.getByTestId("hero-dot-2").click();
		const swatch = visible(page, "hero-swatch-charcoal-flannel");
		const size = await swatch.boundingBox();
		expect(size.width).toBeGreaterThanOrEqual(44);
		await swatch.click();
		await expect(page.getByTestId("hero-stage")).toHaveAttribute("data-fabric", "charcoal-flannel");
		const stageBox = await page.getByTestId("hero-stage").boundingBox();
		const swatchBox = await swatch.boundingBox();
		expect(swatchBox.y).toBeGreaterThan(stageBox.y);
		expect(swatchBox.y + swatchBox.height).toBeLessThanOrEqual(stageBox.y + stageBox.height);
	});

	test("reduced motion: no autoplay, no parallax, no transitions", async ({ page, isMobile }) => {
		await page.emulateMedia({ reducedMotion: "reduce" });
		await page.clock.install();
		await page.goto("/");
		await leaveHero(page);
		await expect(activeSlide(page)).toHaveAttribute("data-autoplay", "off");
		await expect(page.getByTestId("hero-autoplay")).toHaveAttribute("aria-label", "Play slideshow");
		await page.clock.runFor(30_000);
		await expect(activeSlide(page)).toHaveAttribute("data-active", "wholesale");

		const duration = await page
			.getByTestId("hero-slide-wholesale")
			.locator("h1 span span")
			.first()
			.evaluate((el) => parseFloat(getComputedStyle(el).transitionDuration));
		//? the site's reduced-motion rule shortens every transition to 0.01ms rather than removing it
		expect(duration).toBeLessThan(0.001);
		if (!isMobile) {
			await expect(page.locator(".hero-depth").first()).toBeVisible();
			await page.mouse.move(1200, 500);
			await page.mouse.move(1300, 600);
			const transform = await page
				.locator(".hero-depth")
				.first()
				.evaluate((el) => getComputedStyle(el).transform);
			expect(transform).toBe("none");
		}
		await page.getByTestId("hero-next").click();
		await expect(activeSlide(page)).toHaveAttribute("data-active", "retail");
	});

	test("desktop: the scene follows the mouse a little, and the scroll cue moves on", async ({ page, isMobile }) => {
		test.skip(isMobile, "pointer parallax is for desktop mice");
		await page.goto("/");
		const layer = page.getByTestId("hero-scene-wholesale").locator(".hero-depth").first();
		await expect(layer).toBeVisible();
		await page.mouse.move(1300, 700, { steps: 4 });
		await expect.poll(() => page.getByTestId("home-hero").evaluate((el) => el.style.getPropertyValue("--hx"))).toBe("0.403");
		await expect.poll(() => layer.evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m41)).toBeLessThan(0);

		await page.getByTestId("hero-scroll").click();
		await expect(page.getByTestId("home-hero")).not.toBeInViewport({ ratio: 0.5 });
	});

	test("the showroom shows loading, then an error with a retry", async ({ page }) => {
		let fail = true;
		let release = () => {};
		//? held until the loading state has been seen: autoplay can reach slide 2, and start the request, before the click
		const held = new Promise((r) => (release = r));
		await page.route(
			(url) => url.pathname === "/api/fabrics" && url.search === "?limit=48",
			async (route) => {
				await held;
				if (fail) await route.fulfill({ status: 500, json: { success: false, message: "Down" } });
				else await route.continue();
			},
		);
		await page.goto("/");
		await page.getByTestId("hero-dot-2").click();
		await expect(visible(page, "hero-showroom-loading")).toBeVisible();
		release();
		await expect(visible(page, "hero-showroom-error")).toContainText("could not be loaded");
		await expect(page.getByTestId("hero-studio")).toHaveAttribute("href", "/suit-studio");

		fail = false;
		await visible(page, "hero-showroom-error").getByRole("button", { name: "Try again" }).click();
		await expect(visible(page, "hero-swatch-navy-twill")).toBeVisible();
		page.problems.length = 0;
	});

	test("no slide scrolls sideways at phone, tablet and desktop widths", async ({ page }) => {
		for (const [width, height] of [
			[375, 812],
			[390, 844],
			[768, 1024],
			[1440, 900],
			[1920, 1080],
		]) {
			await page.setViewportSize({ width, height });
			await page.goto("/");
			for (let i = 0; i < 3; i++) {
				await page.getByTestId(`hero-dot-${i}`).click();
				const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
				expect(overflow, `${width}px, slide ${i + 1}`).toBeLessThanOrEqual(0);
			}
			await expect(page.getByTestId("hero-dot-2")).toBeInViewport();
		}
	});
});
