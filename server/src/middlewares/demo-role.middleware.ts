import configs from "@configs/config";
import { ForbiddenError } from "@utils/shared/app-errors";
import { DEMO_ROLES, type DemoRole } from "@utils/shared/constants";
import type { NextFunction, Request, Response } from "express";

export const DEMO_ROLE_COOKIE = "as_demo_role";

const isDemoRole = (value: unknown): value is DemoRole =>
	typeof value === "string" && (DEMO_ROLES as readonly string[]).includes(value);

/** Reads the signed demo-role cookie into `req.demoRole`; with DEMO_MODE off nobody has a role. */
export const demoRoleMiddleware = (req: Request, _res: Response, next: NextFunction) => {
	const raw: unknown = req.signedCookies?.[DEMO_ROLE_COOKIE];
	req.demoRole = configs.DEMO_MODE ? (isDemoRole(raw) ? raw : "visitor") : undefined;
	next();
};

//! A demo switch, not authentication: it keeps each role's screens apart, it does not protect real data.
export const requireRole = (role: Exclude<DemoRole, "visitor">) => (req: Request, _res: Response, next: NextFunction) => {
	if (!configs.DEMO_MODE) return next(new ForbiddenError({ message: "This area is only available in the demo" }));
	if (req.demoRole !== role) return next(new ForbiddenError({ message: `Switch to the ${role} role to open this` }));
	next();
};

export { isDemoRole };
