import { test as base, expect } from "@playwright/test";

/**
 * A `page` that records console errors and failed API calls, and fails the test if any occurred.
 * Tests that expect an error can clear `page.problems` before the end.
 */
export const test = base.extend({
	page: async ({ page }, run) => {
		/** @type {string[]} */
		const problems = [];
		page.on("console", (msg) => {
			if (msg.type() === "error") problems.push(`console: ${msg.text()}`);
		});
		page.on("pageerror", (err) => problems.push(`page error: ${err.message}`));
		page.on("response", (res) => {
			if (res.url().includes("/api/") && res.status() >= 500) problems.push(`api ${res.status()}: ${res.url()}`);
		});
		page.on("requestfailed", (req) => {
			//? navigating away cancels in-flight requests; that is not a failure
			if (req.url().includes("/api/") && req.failure()?.errorText !== "net::ERR_ABORTED")
				problems.push(`api failed: ${req.url()}`);
		});
		await page.addInitScript(() => window.localStorage.setItem("as-cookie-notice", "true"));
		Object.assign(page, { problems });
		await run(page);
		expect(problems, "console errors or failed API calls").toEqual([]);
	},
});

export { expect };
