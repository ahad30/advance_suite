import "express-async-errors";
import configs from "@configs/config";
import { httpLogger } from "@libs/logger";
import { optionalAuth } from "@middlewares/auth.middleware";
import { demoRoleMiddleware } from "@middlewares/demo-role.middleware";
import { errorMiddleware, notFoundMiddleware } from "@middlewares/error.middleware";
import { guestTokenMiddleware } from "@middlewares/guest-token.middleware";
import { methodOverrideMiddleware } from "@middlewares/method-override.middleware";
import "@models/index";
import { RootCtrl } from "@modules/root.ctrl";
import { setupRouter } from "@routers/root.routes";
import compression from "compression";
import cookieParser from "cookie-parser";
import cors from "cors";
import express, { type Express } from "express";
import helmet from "helmet";
import hpp from "hpp";
import path from "path";

const ONE_YEAR_SECONDS = 365 * 24 * 60 * 60;

export function buildApp(): Express {
	const app = express();
	app.set("trust proxy", 1);
	app.disable("x-powered-by");

	//? images are loaded by the storefront from another origin in development
	app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
	app.use(cors({ origin: configs.CORS_ORIGINS, credentials: true }));
	app.use(compression());
	if (!configs.IS_TEST) app.use(httpLogger);

	app.use(express.json({ limit: "1mb" }));
	app.use(express.urlencoded({ extended: true, limit: "1mb" }));
	//? collapses ?page=1&page=2 to the last value; filters that accept lists take comma-separated values instead
	app.use(hpp());
	app.use(cookieParser(configs.COOKIE.secret));
	app.use(methodOverrideMiddleware);
	app.use(guestTokenMiddleware);
	app.use(demoRoleMiddleware);
	app.use(optionalAuth);

	//? uploaded file names are random UUIDs or content-specific seed paths, so they can be cached for a year
	app.use(
		"/uploads",
		express.static(path.join(configs.PUBLIC_DIR, "uploads"), {
			index: false,
			maxAge: ONE_YEAR_SECONDS * 1000,
			immutable: true,
		}),
	);

	app.get("/health", RootCtrl.HealthCtrl.show);
	setupRouter(app);
	app.use(notFoundMiddleware);
	app.use(errorMiddleware);
	return app;
}
