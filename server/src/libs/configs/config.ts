import dotenv from "dotenv";
import os from "os";
import path from "path";
import { z } from "zod";

dotenv.config({ path: path.resolve(__dirname, "../../../.env"), quiet: true });

const isTest = process.env.NODE_ENV === "test";

//? defaults that let the test suite run with no .env; production and development must set these
const testDefaults: Record<string, string> = isTest
	? {
			COOKIE_SECRET: "test-cookie-secret-test-cookie-secret",
			CORS_ORIGINS: "http://localhost:5173",
			DB_NAME: "advance_suite_test",
			DB_USER: "postgres",
		}
	: {};

const bool = (fallback: boolean) =>
	z
		.enum(["true", "false", "1", "0", ""])
		.optional()
		.transform((v) => (v === undefined || v === "" ? fallback : v === "true" || v === "1"));

const envSchema = z.object({
	NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
	PORT: z.coerce.number().int().positive().default(5000),
	APP_NAME: z.string().default("Advance Suite"),
	APP_URL: z.string().url().default("http://localhost:5000"),
	FRONTEND_URL: z.string().url().default("http://localhost:5173"),
	CORS_ORIGINS: z
		.string({ error: "CORS_ORIGINS is required: a comma-separated list of allowed browser origins" })
		.min(1)
		.refine(
			(v) => !v.split(",").some((o) => o.trim() === "*"),
			"CORS_ORIGINS cannot be * because the guest cookie needs credentials",
		),

	DB_HOST: z.string().default("127.0.0.1"),
	DB_PORT: z.coerce.number().int().positive().default(5432),
	DB_NAME: z.string({ error: "DB_NAME is required" }).min(1),
	DB_USER: z.string({ error: "DB_USER is required" }).min(1),
	DB_PASSWORD: z.string().default(""),
	DB_SSL: bool(false),
	DB_POOL_MAX: z.coerce.number().int().positive().default(10),
	DB_LOG: bool(false),

	COOKIE_SECRET: z.string({ error: "COOKIE_SECRET is required" }).min(32, "COOKIE_SECRET must be at least 32 characters"),
	COOKIE_SECURE: bool(false),
	COOKIE_SAMESITE: z.enum(["lax", "strict", "none"]).default("lax"),
	GUEST_COOKIE_NAME: z.string().default("as_guest"),
	GUEST_COOKIE_DAYS: z.coerce.number().int().positive().default(180),

	CURRENCY: z.string().length(3).default("USD"),
	RATE_LIMIT_GLOBAL_MAX: z.preprocess((v) => (v === "" ? undefined : v), z.coerce.number().int().positive().optional()),
	REVIEWS_AUTO_APPROVE: bool(true),
	SHOP_EMAIL: z.string().email().default("shop@advancesuite.test"),

	MAIL_HOST: z.string().default(""),
	MAIL_PORT: z.coerce.number().int().positive().default(587),
	MAIL_USERNAME: z.string().default(""),
	MAIL_PASSWORD: z.string().default(""),
	MAIL_SECURE: bool(false),
	MAIL_FROM_ADDRESS: z.string().default("no-reply@advancesuite.test"),
	MAIL_FROM_NAME: z.string().default("Advance Suite"),

	PUBLIC_DIR: z.string().optional(),
	PRIVATE_DIR: z.string().optional(),
	SEED_IMAGES: bool(!isTest),
	RUN_MIGRATIONS: bool(false),
	SEED_DEMO: bool(false),
	DEMO_MODE: bool(isTest),
});

const parsed = envSchema.safeParse({ ...testDefaults, ...process.env });
if (!parsed.success) {
	const lines = parsed.error.issues.map((i) => `  - ${i.path.join(".") || "env"}: ${i.message}`).join("\n");
	throw new Error(`Invalid environment - copy server/.env.example to server/.env and fill it in:\n${lines}`);
}
const env = parsed.data;

if (env.COOKIE_SAMESITE === "none" && !env.COOKIE_SECURE) {
	throw new Error("COOKIE_SAMESITE=none requires COOKIE_SECURE=true");
}

const trimSlash = (url: string) => url.replace(/\/+$/, "");

const configs = {
	ENV: env.NODE_ENV,
	IS_TEST: env.NODE_ENV === "test",
	IS_PROD: env.NODE_ENV === "production",
	PORT: env.PORT,
	APP_NAME: env.APP_NAME,
	APP_URL: trimSlash(env.APP_URL),
	FRONTEND_URL: trimSlash(env.FRONTEND_URL),
	CORS_ORIGINS: env.CORS_ORIGINS.split(",")
		.map((o) => trimSlash(o.trim()))
		.filter(Boolean),
	DB: {
		host: env.DB_HOST,
		port: env.DB_PORT,
		database: env.DB_NAME,
		username: env.DB_USER,
		password: env.DB_PASSWORD,
		ssl: env.DB_SSL,
		poolMax: env.DB_POOL_MAX,
		log: env.DB_LOG,
	},
	COOKIE: {
		secret: env.COOKIE_SECRET,
		secure: env.COOKIE_SECURE,
		sameSite: env.COOKIE_SAMESITE,
		guestName: env.GUEST_COOKIE_NAME,
		guestMaxAgeMs: env.GUEST_COOKIE_DAYS * 24 * 60 * 60 * 1000,
	},
	CURRENCY: env.CURRENCY,
	//? a developer or the e2e suite clicks far faster than a visitor; production keeps the strict default
	RATE_LIMIT_GLOBAL_MAX: env.RATE_LIMIT_GLOBAL_MAX ?? (env.NODE_ENV === "production" ? 300 : 3000),
	REVIEWS_AUTO_APPROVE: env.REVIEWS_AUTO_APPROVE,
	SHOP_EMAIL: env.SHOP_EMAIL,
	MAIL: {
		host: env.MAIL_HOST,
		port: env.MAIL_PORT,
		username: env.MAIL_USERNAME,
		password: env.MAIL_PASSWORD,
		secure: env.MAIL_SECURE,
		fromAddress: env.MAIL_FROM_ADDRESS,
		fromName: env.MAIL_FROM_NAME,
	},
	//? tests write their uploads to a temp folder, never into public/
	PUBLIC_DIR: env.PUBLIC_DIR
		? path.resolve(env.PUBLIC_DIR)
		: env.NODE_ENV === "test"
			? path.join(os.tmpdir(), "advance-suite-test-public")
			: path.resolve(__dirname, "../../../public"),
	//? quote attachments live here, never under PUBLIC_DIR, so no static route can serve them
	PRIVATE_DIR: env.PRIVATE_DIR
		? path.resolve(env.PRIVATE_DIR)
		: env.NODE_ENV === "test"
			? path.join(os.tmpdir(), "advance-suite-test-private")
			: path.resolve(__dirname, "../../../storage/private"),
	SEED_IMAGES: env.SEED_IMAGES,
	RUN_MIGRATIONS: env.RUN_MIGRATIONS,
	SEED_DEMO: env.SEED_DEMO,
	//? turns on the demo role switch and the owner tools; anyone can become the owner, so only demo data belongs here
	DEMO_MODE: env.DEMO_MODE,
};

export type AppConfig = typeof configs;
export default configs;
