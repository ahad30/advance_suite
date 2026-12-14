import { expect, test } from "./fixtures";

//? the pages a visitor reaches first; every internal link on them must open a real page
const START_PAGES = [
	"/",
	"/wholesale",
	"/products",
	"/fabrics",
	"/about",
	"/private-label",
	"/made-to-measure",
	"/demo",
	"/suit-studio",
	"/quote",
];

const NOT_FOUND = /moved or never existed/i;

test.describe("links", () => {
	test.skip(({ isMobile }) => isMobile, "link targets are the same at every width");
	test.describe.configure({ timeout: 180_000 });

	test("every internal link on the main pages opens a real page", async ({ page }) => {
		const targets = new Set();
		for (const path of START_PAGES) {
			await page.goto(path);
			await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
			await page.waitForLoadState("networkidle");
			const hrefs = await page.locator('a[href^="/"]').evaluateAll((links) => links.map((a) => a.getAttribute("href")));
			for (const href of hrefs) targets.add(href.split("#")[0] || "/");
		}

		const broken = [];
		for (const href of targets) {
			await page.goto(href);
			const h1 = page.getByRole("heading", { level: 1 });
			await expect(h1).toBeVisible();
			if (NOT_FOUND.test((await h1.textContent()) ?? "")) broken.push(href);
		}
		expect(broken, `checked ${targets.size} links`).toEqual([]);
		expect(targets.size).toBeGreaterThan(20);
	});
});
