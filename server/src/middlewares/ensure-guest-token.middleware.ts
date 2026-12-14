import configs from "@configs/config";
import type { NextFunction, Request, Response } from "express";
import { randomBytes } from "node:crypto";

/** Gives the browser a signed, http-only guest identifier the first time it saves a draft or uploads a file. */
export const ensureGuestToken = (req: Request, res: Response, next: NextFunction) => {
	if (!req.guestToken) {
		const token = randomBytes(24).toString("base64url");
		res.cookie(configs.COOKIE.guestName, token, {
			signed: true,
			httpOnly: true,
			secure: configs.COOKIE.secure,
			sameSite: configs.COOKIE.sameSite,
			maxAge: configs.COOKIE.guestMaxAgeMs,
			path: "/",
		});
		req.guestToken = token;
	}
	next();
};
