import { randomUUID } from "node:crypto";
import { expect, test } from "./fixtures";

//? sends real requests to the local dev API (DEMO_MODE=true); every company name says it is an e2e test
async function submitInquiry(request) {
	const company = `E2E Owner Test ${randomUUID().slice(0, 8)}`;
	const res = await request.post("/api/wholesale/inquiries", {
		data: {
			idempotencyKey: randomUUID(),
			requestType: "quote",
			company,
			contactName: "E2E Buyer",
			email: "e2e@buyer.example",
			businessType: "retailer",
			utmSource: "linkedin",
			lines: [{ categorySlug: "suits", style: "Two-piece suit", sizes: { "38R": 10, "40R": 15, "42R": 15 } }],
		},
	});
	expect(res.status()).toBe(201);
	return { company, reference: (await res.json()).data.reference };
}

test.describe("Owner dashboard", () => {
	test("a request moves through the pipeline and gets a revised quotation", async ({ page, request }) => {
		const { company, reference } = await submitInquiry(request);

		await page.goto("/owner");
		await expect(page.getByTestId("owner-gate")).toBeVisible();
		await page.getByTestId("demo-role-switch").selectOption("owner");
		await expect(page.getByTestId("owner-demo-label")).toHaveText("Demo data");
		await expect(page.getByTestId("owner-stat-new")).toBeVisible();

		await page.getByTestId("owner-tab-pipeline").click();
		await page.getByTestId("owner-search").fill(reference);
		await page.getByTestId("owner-search").press("Enter");
		const column = page.getByTestId("owner-column-new");
		await expect(column.getByText(company)).toBeVisible();
		await page.getByTestId(`owner-move-${reference}`).selectOption("qualified");
		await expect(page.getByTestId("owner-column-qualified").getByText(company)).toBeVisible();

		await page.getByTestId("owner-column-qualified").getByText(company).click();
		await expect(page.getByTestId("owner-inquiry-reference")).toContainText(reference);
		await expect(page.getByTestId("owner-history")).toContainText("New → Qualified");
		await page.getByTestId("owner-note-input").fill("Asked for swatches by courier");
		await page.getByTestId("owner-note-save").click();
		await expect(page.getByTestId("owner-history")).toContainText("Asked for swatches by courier");

		await page.getByTestId("owner-quote-new").click();
		await page.getByTestId("owner-quote-line-0-price").fill("189.50");
		await page.getByTestId("owner-quote-discount").fill("10");
		await page.getByTestId("owner-quote-shipping").fill("125");
		// 40 × 189.50 = 7580.00, less 10% = 6822.00, plus 125.00 = 6947.00
		await expect(page.getByTestId("owner-quote-total")).toHaveText("$6,947");
		await page.getByTestId("owner-quote-save").click();
		await expect(page.getByTestId("owner-quote-rev-1")).toContainText("Draft");
		await page.getByTestId("owner-quote-send").click();
		await expect(page.getByTestId("owner-quote-rev-1")).toContainText("Sent");
		await expect(page.getByTestId("owner-inquiry-status")).toHaveValue("quoted");

		await page.getByTestId("owner-quote-edit-1").click();
		await page.getByTestId("owner-quote-discount").fill("12.5");
		await page.getByTestId("owner-quote-save").click();
		await expect(page.getByTestId("owner-quote-rev-2")).toContainText("Draft");
		await expect(page.getByTestId("owner-quote-rev-1")).toContainText("Superseded");

		await page.getByTestId("owner-quote-print-1").click();
		await expect(page.getByTestId("quote-document")).toContainText("not an offer");
		await expect(page.getByTestId("quote-document-total")).toHaveText("$6,947");
	});

	test("a visitor never sees owner data, and the API refuses it", async ({ page, request }) => {
		const res = await request.get("/api/owner/inquiries");
		expect(res.status()).toBe(403);
		await page.goto("/owner/pipeline");
		await expect(page.getByTestId("owner-gate")).toBeVisible();
		await expect(page.getByTestId("owner-board")).toHaveCount(0);
	});

	test("the owner pages never scroll sideways", async ({ page }) => {
		await page.goto("/");
		await page.getByTestId("demo-role-switch").selectOption("owner");
		for (const path of ["/owner", "/owner/pipeline"]) {
			await page.goto(path);
			await expect(page.getByTestId("owner-home")).toBeVisible();
			const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
			expect(overflow, path).toBeLessThanOrEqual(0);
		}
	});
});
