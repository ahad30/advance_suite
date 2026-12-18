import type { DemoRole } from "@utils/shared/constants";

declare global {
	namespace Express {
		interface Request {
			//? set by guestTokenMiddleware from the signed cookie; Phase 2 adds `user` beside it
			guestToken?: string;
			//? set by demoRoleMiddleware only when DEMO_MODE is on
			demoRole?: DemoRole;
		}
	}
}

export {};
