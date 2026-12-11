import configs from "@configs/config";
import type { NextFunction, Request, Response } from "express";

const TOKEN_PATTERN = /^[A-Za-z0-9_-]{32}$/;

/** Reads the signed guest cookie into `req.guestToken`; a missing, unsigned or tampered cookie leaves it undefined. */
export const guestTokenMiddleware = (req: Request, _res: Response, next: NextFunction) => {
	const raw: unknown = req.signedCookies?.[configs.COOKIE.guestName];
	req.guestToken = typeof raw === "string" && TOKEN_PATTERN.test(raw) ? raw : undefined;
	next();
};
