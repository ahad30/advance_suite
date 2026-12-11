import type { Response } from "express";
import type { PageMeta } from "@utils/db/paginate";
import { normalizeError } from "@utils/shared/app-errors";

export interface OkBody<T> {
	data: T;
	message?: string | null;
	meta?: PageMeta | Record<string, unknown>;
}

//* One envelope for every response: { success, message, data, meta? }
export const sendOk = <T>(res: Response, body: OkBody<T>, statusCode = 200): Response =>
	res.status(statusCode).json({
		success: true,
		message: body.message ?? null,
		data: body.data,
		...(body.meta ? { meta: body.meta } : {}),
	});

export const sendCreated = <T>(res: Response, body: OkBody<T>): Response => sendOk(res, body, 201);

export function sendError(res: Response, err: unknown): Response {
	const e = normalizeError(err);
	return res.status(e.statusCode).json({
		success: false,
		message: e.message,
		...(e.errors ? { errors: e.errors } : {}),
		...(e.details !== undefined ? { details: e.details } : {}),
	});
}
