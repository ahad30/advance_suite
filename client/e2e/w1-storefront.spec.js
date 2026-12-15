import { expect, test } from "./fixtures";

test.describe("W1 storefront", () => {
	test("every page says it is an independent demonstration prototype", async ({ page }) => {
		for (const path of ["/", "/wholesale", "/products"]) {
			await page.goto(path);
			await expect(page.getByTestId("prototype-notice")).toContainText("Independent SaihanLabs demonstration prototype");
		}
		await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
	});

	test("the home page leads to the quote builder", async ({ page }) => {
		await page.goto("/");
		await page.getByTestId("hero-quote").click();
		await expect(page).toHaveURL(/\/quote$/);
		await expect(page.getByTestId("quote-step-title")).toHaveText("Garments");
	});

	test("old links to the wholesale quote section still land on it", async ({ page }) => {
		await page.goto("/wholesale#quote");
		await expect(page.getByTestId("wholesale-quote-section")).toBeInViewport();
		await expect(page.getByTestId("wholesale-quote-notice")).toContainText("Demonstration");
		await expect(page.getByTestId("wholesale-quote-start")).toHaveAttribute("href", "/quote");
	});

	test("the home page makes no delivery, returns or alteration promises", async ({ page }) => {
		await page.goto("/");
		await expect(page.getByTestId("home-final")).toBeVisible();
		await expect(page.locator("main")).not.toContainText(
			/free shipping|free alteration|alterations on us|easy returns|within 30 days/i,
		);
	});

	test("the catalogue filters by size through the URL and opens a product", async ({ page, isMobile }) => {
		await page.goto("/products");
		await expect(page.getByTestId("products-grid").locator("article").first()).toBeVisible();
		if (isMobile) await page.getByTestId("products-filters-open").click();
		const panel = page.getByTestId("filter-panel").locator("visible=true");
		await panel.getByTestId("filter-size-32").click();
		await expect(page).toHaveURL(/size=32/);
		if (isMobile) await page.getByRole("button", { name: /^Show \d+ piece/ }).click();

		const first = page.getByTestId("products-grid").locator("article").first();
		await expect(first).toContainText(/Trousers/i);
		await first.getByRole("link").click();
		await expect(page.getByTestId("product-title")).toBeVisible();
		await expect(page.getByTestId("product-size-32")).toBeVisible();
	});

	test("a product shows availability per size and a size guide", async ({ page }) => {
		await page.goto("/products/navy-double-breasted-blazer");
		await page.getByTestId("product-size-40R").click();
		await expect(page.getByTestId("product-availability")).toContainText("40R:");
		await page.getByTestId("product-size-guide").click();
		await expect(page.getByRole("dialog", { name: "Jacket sizes" })).toBeVisible();
		await page.keyboard.press("Escape");
		await expect(page.getByTestId("product-wholesale")).toHaveAttribute("href", "/quote?product=navy-double-breasted-blazer");
	});

	test("a fabric page lists the pieces made from it", async ({ page }) => {
		await page.goto("/fabrics");
		await page.getByTestId("fabric-navy-twill").click();
		await expect(page.getByTestId("fabric-title")).toHaveText("Navy Twill");
		await expect(page.getByTestId("fabric-pieces").locator("article").first()).toBeVisible();
	});

	test("an unknown product shows Not Found", async ({ page }) => {
		await page.goto("/products/no-such-product");
		await expect(page.getByRole("heading", { level: 1 })).toContainText(/moved or never existed/i);
		page.problems.length = 0;
	});
});
