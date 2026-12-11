import { globalLimiter } from "@middlewares/rate-limit.middleware";
import { type Express, Router } from "express";
import systemR from "./system.routes";

//* Every area router is mounted on one /api router; each milestone adds its router here
export const setupRouter = (app: Express) => {
	const api = Router();
	api.use(globalLimiter);
	api.use(systemR);
	app.use("/api", api);
};
