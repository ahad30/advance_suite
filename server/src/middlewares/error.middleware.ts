import { logger } from "@libs/logger";
import { sendError } from "@utils/server/response";
import { normalizeError, NotFoundError } from "@utils/shared/app-errors";
import type { NextFunction, Request, Response } from "express";

export const notFoundMiddleware = (req: Request, _res: Response, next: NextFunction) => {
	next(new NotFoundError({ message: `Route ${req.method} ${req.path} not found` }));
};

export const errorMiddleware = (err: unknown, req: Request, res: Response, _next: NextFunction): void => {
	const normalized = normalizeError(err);
	const log = req.log ?? logger;
	if (normalized.statusCode >= 500) {
		log.error({ err, internal: normalized.internal }, "request failed");
	} else {
		log.warn({ status: normalized.statusCode, message: normalized.message }, "request rejected");
	}
	if (res.headersSent) return;
	sendError(res, normalized);
};
