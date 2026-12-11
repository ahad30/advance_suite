import type { NextFunction, Request, Response } from "express";

//* Phase 2 replaces this with JWT + refresh-token checks that set req.user; Phase 1 has no accounts, so every request is a guest.
export const optionalAuth = (_req: Request, _res: Response, next: NextFunction) => next();
