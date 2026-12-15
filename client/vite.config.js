import react from "@vitejs/plugin-react";
import { fileURLToPath, URL } from "node:url";
import { defineConfig, loadEnv } from "vite";
import { configDefaults } from "vitest/config";

export default defineConfig(({ mode }) => {
	const env = loadEnv(mode, process.cwd(), "");
	const apiTarget = env.VITE_DEV_API_PROXY || "http://localhost:5000";
	return {
		plugins: [react()],
		resolve: {
			alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
		},
		//? scan every lazy page at startup, so a first visit never triggers a re-optimise and full reload
		optimizeDeps: { entries: ["index.html", "src/**/*.{js,jsx}", "!src/**/*.test.{js,jsx}", "!src/test/**"] },
		server: {
			port: 5175,
			strictPort: true,
			//? Playwright writes traces here during a run; watching them reloads the pages under test
			watch: { ignored: ["**/test-results/**", "**/playwright-report/**", "**/blob-report/**"] },
			//? same-origin in development, so the httpOnly guest cookie works without SameSite=None
			proxy: {
				"/api": { target: apiTarget, changeOrigin: true },
				"/uploads": { target: apiTarget, changeOrigin: true },
			},
		},
		test: {
			environment: "jsdom",
			globals: true,
			setupFiles: ["./src/test/setup.js"],
			exclude: [...configDefaults.exclude, "e2e/**"],
			css: false,
			//? Node's fetch needs an absolute URL; tests stub fetch, so the host is never contacted
			env: { VITE_API_BASE_URL: "http://localhost/api" },
		},
	};
});
