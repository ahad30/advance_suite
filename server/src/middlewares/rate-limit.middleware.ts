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

/** Public form posts (reviews now; contact, newsletter, bulk orders and made-to-measure later): 10 per 15 minutes per IP. */
export const formLimiter = limiter(10, "You have sent several forms in a short time. Please wait a few minutes and try again.");
