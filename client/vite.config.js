import react from "@vitejs/plugin-react";
import { fileURLToPath, URL } from "node:url";
import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => {
	const env = loadEnv(mode, process.cwd(), "");
	const apiTarget = env.VITE_DEV_API_PROXY || "http://localhost:5000";
	return {
		plugins: [react()],
		resolve: {
			alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
		},
		server: {
			port: 5173,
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
			css: false,
			//? Node's fetch needs an absolute URL; tests stub fetch, so the host is never contacted
			env: { VITE_API_BASE_URL: "http://localhost/api" },
		},
	};
});
