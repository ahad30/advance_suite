import configs from "@configs/config";
import { DEMO_ROLE_COOKIE, isDemoRole } from "@middlewares/demo-role.middleware";
import { sendOk } from "@utils/server/response";
import { NotFoundError, ValidationError } from "@utils/shared/app-errors";
import { DEMO_ROLES } from "@utils/shared/constants";
import type { Request, Response } from "express";

const ROLE_COOKIE_DAYS = 30;

//? with DEMO_MODE off the switch does not exist at all, so it answers like any unknown route
const ensureDemo = () => {
	if (!configs.DEMO_MODE) throw new NotFoundError({ message: "Not found" });
};

export const DemoCtrl = {
	showRole: async (req: Request, res: Response) => {
		ensureDemo();
		return sendOk(res, { data: { role: req.demoRole ?? "visitor", roles: DEMO_ROLES } });
	},
	setRole: async (req: Request, res: Response) => {
		ensureDemo();
		const role: unknown = req.body?.role;
		if (!isDemoRole(role)) {
			const message = `Role must be one of ${DEMO_ROLES.join(", ")}`;
			throw new ValidationError({ message, errors: { role: [message] } });
		}
		res.cookie(DEMO_ROLE_COOKIE, role, {
			signed: true,
			httpOnly: true,
			secure: configs.COOKIE.secure,
			sameSite: configs.COOKIE.sameSite,
			maxAge: ROLE_COOKIE_DAYS * 24 * 60 * 60 * 1000,
			path: "/",
		});
		return sendOk(res, { data: { role, roles: DEMO_ROLES }, message: `Viewing as ${role}` });
	},
};
