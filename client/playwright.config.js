import { defineConfig, devices } from "@playwright/test";

const BASE_URL = process.env.E2E_BASE_URL ?? "http://localhost:5173";

/**
 * Browser tests against the running app (client on 5173, API on 5000, local dev database).
 * Starts both dev servers when they are not already running.
 */
export default defineConfig({
	testDir: "./e2e",
	fullyParallel: true,
	forbidOnly: Boolean(process.env.CI),
	retries: process.env.CI ? 1 : 0,
	reporter: [["list"], ["html", { open: "never" }]],
	use: {
		baseURL: BASE_URL,
		trace: "retain-on-failure",
		screenshot: "only-on-failure",
	},
	projects: [
		{ name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
		{ name: "mobile", use: { ...devices["Pixel 7"], viewport: { width: 375, height: 812 } } },
	],
	webServer: [
		{
			command: "npm run dev",
			cwd: "../server",
			url: "http://localhost:5000/api/health",
			reuseExistingServer: true,
			timeout: 60_000,
		},
		{ command: "npm run dev", url: BASE_URL, reuseExistingServer: true, timeout: 60_000 },
	],
});
