import { expect, test } from "./fixtures";

test.describe("smoke", () => {
	test("home renders its sections from the live API", async ({ page }) => {
		await page.goto("/");
		await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
		//? the lower sections are built as they near the screen, so reach the section before its tiles
		await page.getByTestId("home-occasions").scrollIntoViewIfNeeded();
		const wedding = page.getByTestId("home-occasion-wedding");
		await wedding.scrollIntoViewIfNeeded();
		await expect(wedding).toHaveAttribute("href", "/collections/the-wedding-edit");
		await expect(wedding).toContainText(/\d+ pieces/);
		await expect(page.getByTestId("announcement-text")).not.toBeEmpty();
		await expect(page).toHaveTitle(/Advance Suite/);
	});

	test("an unknown address shows Not Found inside the site frame", async ({ page }) => {
		await page.goto("/no-such-page");
		await expect(page.getByTestId("site-header")).toBeVisible();
		await expect(page.getByRole("heading", { level: 1 })).toContainText(/moved or never existed/i);
	});

	test("the skip link moves focus to the main content", async ({ page }) => {
		await page.goto("/");
		await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
		await page.keyboard.press("Tab");
		const skip = page.getByRole("link", { name: "Skip to content" });
		await expect(skip).toBeFocused();
		await skip.press("Enter");
		await expect(page.locator("main#main")).toBeFocused();
	});
});

test.describe("smoke: desktop navigation", () => {
	test.skip(({ isMobile }) => isMobile, "desktop menu only");

	test("the Ready to Wear menu opens from the keyboard and closes on Escape", async ({ page }) => {
		await page.goto("/");
		const trigger = page.getByTestId("mega-menu-rtw");
		await trigger.focus();
		await page.keyboard.press("Enter");
		await expect(page.getByTestId("mega-menu-category-solids")).toBeVisible();
		await page.keyboard.press("Escape");
		await expect(trigger).toHaveAttribute("aria-expanded", "false");
	});
});

test.describe("smoke: mobile navigation", () => {
	test.skip(({ isMobile }) => !isMobile, "mobile menu only");

	test("the menu drawer opens, lists categories and closes", async ({ page }) => {
		await page.goto("/");
		await page.getByTestId("mobile-menu-open").click();
		const dialog = page.getByRole("dialog", { name: "Menu" });
		await expect(dialog).toBeVisible();
		await page.keyboard.press("Escape");
		await expect(dialog).toBeHidden();
	});

	test("the page never scrolls sideways", async ({ page }) => {
		await page.goto("/");
		const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
		expect(overflow).toBeLessThanOrEqual(0);
	});
});
