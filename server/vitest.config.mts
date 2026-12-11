import path from "node:path";
import { defineConfig } from "vitest/config";

//! globalSetup runs in this process and imports the app config, which reads NODE_ENV to pick its test defaults
process.env.NODE_ENV = "test";

const src = (p: string) => path.resolve(import.meta.dirname, "src", p);

export default defineConfig({
	//? mirrors the paths in tsconfig.json
	resolve: {
		alias: {
			"@configs": src("libs/configs"),
			"@libs": src("libs"),
			"@models": src("models"),
			"@modules": src("modules"),
			"@middlewares": src("middlewares"),
			"@routers": src("routers"),
			"@utils": src("utils"),
		},
	},
	test: {
		env: { NODE_ENV: "test" },
		projects: [
			{
				extends: true,
				test: { name: "unit", include: ["test/unit/**/*.test.ts"], environment: "node" },
			},
			{
				extends: true,
				test: {
					name: "api",
					include: ["test/api/**/*.test.ts"],
					globalSetup: ["test/setup/global-api.ts"],
					//? every file writes to the one test database
					fileParallelism: false,
					testTimeout: 30_000,
				},
			},
		],
	},
});
