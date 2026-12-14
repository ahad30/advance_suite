import { expect, test } from "./fixtures";

//? these tests send real requests to the local dev API; every company name says it is an e2e test
const REFERENCE = /^AS-Q-\d{4}-\d{4,}$/;
const preview = (page) => page.getByTestId("studio-preview");
const next = (page, isMobile) => page.getByTestId(isMobile ? "quote-next-mobile" : "quote-next");
const submit = (page, isMobile) => page.getByTestId(isMobile ? "quote-submit-mobile" : "quote-submit");

//? option cards are native radios hidden behind their label; a visitor clicks the card, so the test does too
const pick = (page, testId) => page.getByTestId(testId).locator("xpath=following-sibling::label[1]").click();

async function fillCompany(page, company) {
	await page.getByTestId("quote-company-company").fill(company);
	await page.getByTestId("quote-company-businessType").selectOption("retailer");
	await page.getByTestId("quote-company-contactName").fill("E2E Buyer");
	await page.getByTestId("quote-company-email").fill("e2e@buyer.example");
}

test.describe("Suit Studio", () => {
	test("every choice changes the drawing, by mouse and keyboard", async ({ page }) => {
		await page.goto("/suit-studio");
		await expect(preview(page)).toHaveAttribute("data-lapel", "notch");
		await pick(page, "studio-lapel-peak");
		await expect(preview(page)).toHaveAttribute("data-lapel", "peak");
		await pick(page, "studio-breasted-double");
		await expect(preview(page)).toHaveAttribute("data-breasted", "double");
		await expect(preview(page)).toHaveAttribute("data-buttons", "6");
		await page.getByTestId("studio-fit-slim").focus();
		await page.keyboard.press("ArrowRight");
		await expect(preview(page)).toHaveAttribute("data-fit", "modern");
		await pick(page, "studio-material-brass");
		await expect(preview(page)).toHaveAttribute("data-material", "brass");
		await pick(page, "studio-fabric-sand-linen");
		await expect(preview(page)).toHaveAttribute("data-fabric", "sand-linen");
		await pick(page, "studio-lining-paisley-burgundy");
		await expect(preview(page)).toHaveAttribute("data-view", "inside");
		await expect(preview(page)).toHaveAttribute("data-lining", "paisley-burgundy");
		await page.getByTestId("studio-monogram").fill("j.d!s9");
		await expect(page.getByTestId("studio-monogram")).toHaveValue("JDS");
		await expect(page).not.toHaveURL(/JDS|monogram/);
		await expect(page).toHaveURL(/lapel=peak.*breasted=double/);
		await expect(page.getByTestId("studio-disclaimer")).toContainText("not a virtual fitting");
	});

	test("a shared link restores the design, and a bad link is reset and explained", async ({ page }) => {
		await page.goto("/suit-studio?fabric=slate-windowpane&lapel=shawl&breasted=single&buttons=1&fit=classic&view=front");
		await expect(preview(page)).toHaveAttribute("data-lapel", "shawl");
		await expect(preview(page)).toHaveAttribute("data-fabric", "slate-windowpane");
		await expect(page.getByTestId("studio-link-notice")).toHaveCount(0);

		await page.goto("/suit-studio?lapel=%3Cscript%3E&buttons=99&fabric=no-such-cloth&fit=baggy");
		await expect(page.getByTestId("studio-link-notice")).toContainText("lapel");
		await expect(page.getByTestId("studio-link-notice")).toContainText("fabric");
		await expect(preview(page)).toHaveAttribute("data-lapel", "notch");
		await expect(preview(page)).toHaveAttribute("data-fabric", "navy-twill");
		await expect(preview(page)).toHaveAttribute("data-fit", "modern");
	});

	test("saves a design, copies a link and resets after confirming", async ({ page, context }) => {
		await context.grantPermissions(["clipboard-read", "clipboard-write"]);
		await page.goto("/suit-studio");
		await pick(page, "studio-lapel-peak");
		await page.getByTestId("studio-design-name").fill("E2E peak");
		await page.getByTestId("studio-save").click();
		await expect(page.getByTestId("studio-saved-list")).toContainText("E2E peak");
		await page.getByTestId("studio-copy-link").click();
		await expect(page.getByTestId("studio-copy-link")).toContainText(/Copied|Copy link/);

		await page.getByTestId("studio-reset").click();
		await page.getByTestId("studio-reset-confirm").click();
		await expect(preview(page)).toHaveAttribute("data-lapel", "notch");
		await page.reload();
		await expect(page.getByTestId("studio-saved-list")).toContainText("E2E peak");
		await page.getByTestId("studio-saved-load").first().click();
		await expect(preview(page)).toHaveAttribute("data-lapel", "peak");
	});

	test("private label shows the label inside the jacket and a packaging concept", async ({ page }) => {
		await page.goto("/suit-studio");
		await page.getByTestId("studio-private-label-toggle").click();
		await page.getByTestId("studio-brand").fill("E2E Label Co");
		await expect(preview(page)).toHaveAttribute("data-view", "inside");
		await expect(preview(page).locator('[data-part="brand-label"]')).toContainText("E2E LABEL CO");
		await pick(page, "studio-packaging-gift-box");
		await expect(page.getByTestId("studio-packaging-preview")).toHaveAttribute("data-packaging", "gift-box");
		await expect(page.getByTestId("studio-summary-brand")).toHaveText("E2E Label Co");
		await expect(page).not.toHaveURL(/E2E/);
	});

	test("a design goes into the quote with its sizes and is sent", async ({ page, isMobile }) => {
		await page.goto("/suit-studio");
		await pick(page, "studio-lapel-peak");
		await page.getByTestId("studio-sizes-fill-total").fill("100");
		await page.getByTestId("studio-sizes-fill").click();
		await expect(page.getByTestId("studio-sizes-total")).toContainText("100 pieces");
		await page.getByTestId("studio-add-to-quote").click();
		await expect(page).toHaveURL(/\/quote/);
		await expect(page.getByTestId("quote-step-title")).toHaveText("Review and send");
		await expect(page.getByTestId("quote-review-line")).toContainText("peak lapel");
		await expect(page.getByTestId("quote-review-line")).toContainText("100 pcs");
		await page.getByTestId("quote-review-company-edit").click();
		await fillCompany(page, "E2E Studio Transfer (test)");
		await next(page, isMobile).click();
		await submit(page, isMobile).click();
		await expect(page.getByTestId("quote-reference")).toHaveText(REFERENCE);
		await expect(page.getByTestId("quote-receipt-pieces")).toHaveText("100");
	});
});

test.describe("Quote builder", () => {
	test("100 suits across seven sizes, kept through a reload, sent once", async ({ page, isMobile }) => {
		await page.goto("/quote");
		await expect(page.getByTestId("quote-step-title")).toHaveText("Garments");
		await next(page, isMobile).click();
		await expect(page.getByTestId("quote-errors")).toContainText("Add at least one garment");
		await page.getByTestId("quote-add-category").selectOption("suits");
		await page.getByTestId("quote-add-line").click();
		await next(page, isMobile).click();
		await page.getByTestId("quote-line-0-fabric").selectOption("navy-twill");
		await next(page, isMobile).click();
		await page.getByTestId("quote-line-0-sizes-fill-total").fill("100");
		await page.getByTestId("quote-line-0-sizes-fill").click();
		await expect(page.getByTestId("quote-summary-pieces")).toHaveText("100");

		await page.reload();
		await expect(page.getByTestId("quote-step-title")).toHaveText("Sizes and quantities");
		await expect(page.getByTestId("quote-line-0-sizes-input-40R")).toHaveValue("15");

		await next(page, isMobile).click();
		await next(page, isMobile).click();
		await next(page, isMobile).click();
		await expect(page.getByTestId("quote-step-title")).toHaveText("Company and delivery");
		await next(page, isMobile).click();
		await expect(page.getByTestId("quote-company-email")).toHaveAttribute("aria-invalid", "true");
		await fillCompany(page, "E2E Hundred Suits (test)");
		await next(page, isMobile).click();
		await submit(page, isMobile).click();
		await expect(page.getByTestId("quote-reference")).toHaveText(REFERENCE);
		await expect(page.getByTestId("quote-receipt-pieces")).toHaveText("100");
		await page.getByTestId("quote-start-another").click();
		await expect(page.getByTestId("quote-summary-pieces")).toHaveText("0");
	});

	test("a sample-only request needs no garments or minimums", async ({ page, isMobile }) => {
		await page.goto("/quote?type=samples&sample=sand-linen");
		await expect(page.getByTestId("quote-step-title")).toHaveText("Cloths to sample");
		await expect(page.getByTestId("quote-sample-sand-linen")).toHaveAttribute("aria-pressed", "true");
		await page.getByTestId("quote-sample-navy-twill").click();
		await expect(page.getByTestId("quote-sample-count")).toContainText("2 of");
		await next(page, isMobile).click();
		await fillCompany(page, "E2E Samples Only (test)");
		await next(page, isMobile).click();
		await expect(page.getByTestId("quote-review-samples")).toContainText("Sand");
		await submit(page, isMobile).click();
		await expect(page.getByTestId("quote-reference")).toHaveText(REFERENCE);
		await expect(page.getByTestId("quote-receipt-pieces")).toHaveText("2");
	});

	test("a line under the demonstration minimum is flagged before sending", async ({ page }) => {
		await page.goto("/quote");
		await page.getByTestId("quote-add-line").click();
		await page.goto("/quote?step=sizes");
		await expect(page.getByTestId("quote-step-title")).toHaveText("Sizes and quantities");
		await page.getByTestId("quote-line-0-sizes-input-40R").fill("5");
		await expect(page.getByTestId("quote-line-0-sizes-total")).toContainText("demonstration minimum");
		await page.goto("/quote?step=review");
		await expect(page.getByTestId("quote-review-lines")).toContainText("at least 20 pieces");
	});
});

test.describe("Fabric Explorer", () => {
	test("filters by colour and fibre, keeps favourites, compares cloths", async ({ page }) => {
		await page.goto("/fabrics");
		await page.getByTestId("fabrics-colour-grey").click();
		await expect(page).toHaveURL(/colour=grey/);
		await expect(page.getByTestId("fabrics-count")).toContainText("3 of");
		await page.getByTestId("fabrics-fibre-linen").click();
		await expect(page.getByTestId("fabrics-grid")).toHaveCount(0);
		await page.getByTestId("fabrics-clear-filters").first().click();

		await page.getByTestId("fabric-fav-navy-twill").click();
		await page.reload();
		await expect(page.getByTestId("fabric-fav-navy-twill")).toHaveAttribute("aria-pressed", "true");
		await page.getByTestId("fabrics-saved-only").click();
		await expect(page.getByTestId("fabrics-count")).toContainText("1 of");
		await page.getByTestId("fabrics-saved-only").click();

		await page.getByTestId("fabric-compare-navy-twill").click();
		await page.getByTestId("fabric-compare-sand-linen").click();
		await page.getByTestId("fabric-compare-oatmeal-boucle").click();
		await expect(page.getByTestId("fabric-compare-slate-windowpane")).toBeDisabled();
		await page.getByTestId("fabrics-compare-open").click();
		const table = page.getByTestId("fabrics-compare-table");
		await expect(table).toContainText("Navy Twill");
		await expect(table).toContainText("Oatmeal");
		await page.getByTestId("fabrics-compare-samples").click();
		await expect(page).toHaveURL(/\/quote$/);
		await expect(page.getByTestId("quote-sample-count")).toContainText("3 of");
	});

	test("a cloth zooms by keyboard and links to the Studio, a quote and a sample", async ({ page }) => {
		await page.goto("/fabrics/olive-herringbone");
		const zoom = page.getByTestId("fabric-zoom");
		await zoom.focus();
		await page.keyboard.press("Enter");
		await expect(zoom).toHaveAttribute("aria-pressed", "true");
		await page.keyboard.press("ArrowLeft");
		await page.keyboard.press("Escape");
		await expect(zoom).toHaveAttribute("aria-pressed", "false");
		await expect(page.getByTestId("fabric-suitability")).toContainText("Suits");
		await expect(page.getByTestId("fabric-studio")).toHaveAttribute("href", "/suit-studio?fabric=olive-herringbone");
		await expect(page.getByTestId("fabric-sample")).toHaveAttribute("href", "/quote?type=samples&sample=olive-herringbone");
		await page.getByTestId("fabric-wholesale").click();
		await expect(page.getByTestId("quote-summary")).toContainText("Garment lines");
	});
});

test.describe("Guided demo", () => {
	test("loads the New York scenario and stores a fresh request each run", async ({ page, isMobile }) => {
		await page.goto("/demo");
		await expect(page.getByTestId("demo-title")).toHaveText("Advance Suite — A Smarter Digital Future for Wholesale Fashion");
		await expect(page.getByText("Presented by SaihanLabs")).toBeVisible();
		await expect(page.getByTestId("demo-next-phase")).toContainText("Owner Dashboard");
		await expect(page.getByTestId("demo-next-phase").getByRole("button")).toHaveCount(0);

		const references = [];
		for (let run = 0; run < 2; run++) {
			await page.goto("/demo");
			await page.getByTestId("demo-load-scenario").click();
			await expect(page.getByTestId("quote-step-title")).toHaveText("Review and send");
			await expect(page.getByTestId("quote-summary-pieces")).toHaveText("100");
			await expect(page.getByTestId("quote-review-company")).toContainText("fictional");
			await submit(page, isMobile).click();
			const reference = page.getByTestId("quote-reference");
			await expect(reference).toHaveText(REFERENCE);
			references.push(await reference.textContent());
		}
		expect(references[0]).not.toBe(references[1]);
	});
});

test.describe("Layout", () => {
	test("the new pages never scroll sideways", async ({ page }) => {
		await page.goto("/suit-studio");
		await page.getByTestId("studio-design-name").fill("A design with a long enough name to test truncation");
		await page.getByTestId("studio-save").click();
		await expect(page.getByTestId("studio-saved-list")).toBeVisible();
		const paths = ["/suit-studio", "/quote", "/fabrics", "/fabrics/olive-herringbone", "/demo"];
		for (const path of paths) {
			if (path !== "/suit-studio") await page.goto(path);
			await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
			const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
			expect(overflow, path).toBeLessThanOrEqual(0);
		}
	});
});
