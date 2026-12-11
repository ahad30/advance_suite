import pino from "pino";
import pinoHttp from "pino-http";

const REDACT_PATHS = [
	"req.headers.authorization",
	"req.headers.cookie",
	'res.headers["set-cookie"]',
	"*.password",
	"*.token",
	"*.guestToken",
	"*.email",
	"*.phone",
	"*.contactEmail",
	"*.contactPhone",
];

export const logger = pino({
	level: process.env.LOG_LEVEL || (process.env.NODE_ENV === "test" ? "silent" : "info"),
	redact: { paths: REDACT_PATHS, censor: "[REDACTED]" },
	transport:
		process.env.LOG_PRETTY === "true"
			? { target: "pino-pretty", options: { colorize: true, translateTime: "SYS:standard" } }
			: undefined,
});

export const httpLogger = pinoHttp({
	logger,
	autoLogging: { ignore: (req) => (req.url ?? "").startsWith("/uploads") },
	serializers: {
		req: (req) => ({ id: req.id, method: req.method, url: req.url }),
		res: (res) => ({ statusCode: res.statusCode }),
	},
});
