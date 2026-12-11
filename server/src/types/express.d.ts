declare global {
	namespace Express {
		interface Request {
			//? set by guestTokenMiddleware from the signed cookie; Phase 2 adds `user` beside it
			guestToken?: string;
		}
	}
}

export {};
