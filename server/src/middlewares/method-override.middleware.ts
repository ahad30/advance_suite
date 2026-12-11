import type { NextFunction, Request, Response } from "express";

const OVERRIDABLE = new Set(["PUT", "PATCH", "DELETE"]);

//? lets a client that can only POST (plain HTML forms, some proxies) send PATCH/DELETE via _method or X-HTTP-Method-Override
export const methodOverrideMiddleware = (req: Request, _res: Response, next: NextFunction) => {
	if (req.method !== "POST") return next();
	const raw = (req.body as Record<string, unknown> | undefined)?._method ?? req.get("x-http-method-override");
	const method = typeof raw === "string" ? raw.toUpperCase() : "";
	if (OVERRIDABLE.has(method)) req.method = method;
	next();
};
