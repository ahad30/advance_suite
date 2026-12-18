import configs from "@configs/config";
import { sendError } from "@utils/server/response";
import { TooManyRequestsError } from "@utils/shared/app-errors";
import { rateLimit } from "express-rate-limit";

const FIFTEEN_MINUTES = 15 * 60 * 1000;

const limiter = (limit: number, message: string) =>
	rateLimit({
		windowMs: FIFTEEN_MINUTES,
		limit,
		standardHeaders: "draft-8",
		legacyHeaders: false,
		//? API tests fire hundreds of requests from one IP; the limiters get their own tests
		skip: () => configs.IS_TEST && process.env.RATE_LIMIT_IN_TESTS !== "true",
		handler: (_req, res) => {
			sendError(res, new TooManyRequestsError({ message }));
		},
	});

/** Every /api route, per IP per 15 minutes (300 in production; RATE_LIMIT_GLOBAL_MAX). Stricter limiters sit on their routes. */
export const globalLimiter = limiter(
	configs.RATE_LIMIT_GLOBAL_MAX,
	"Too many requests. Please wait a few minutes and try again.",
);

/** Public form posts (reviews now; contact, bulk orders and made-to-measure later): 10 per 15 minutes per IP. */
export const formLimiter = limiter(10, "You have sent several forms in a short time. Please wait a few minutes and try again.");

//? the presenter and the e2e suite submit many quote requests in a row; production keeps the form limit
export const inquiryLimiter = limiter(
	configs.IS_PROD ? 10 : 200,
	"You have sent several quote requests in a short time. Please wait a few minutes and try again.",
);

//? the e2e suite signs up on every run; production keeps the form limit
export const NEWSLETTER_LIMIT = configs.IS_PROD ? 10 : 200;
export const newsletterLimiter = limiter(
	NEWSLETTER_LIMIT,
	"You have sent several forms in a short time. Please wait a few minutes and try again.",
);

/** Attachment uploads and draft saves: 60 per 15 minutes per IP in production. */
export const draftLimiter = limiter(configs.IS_PROD ? 60 : 1000, "Too many saves in a short time. Please wait a few minutes.");
