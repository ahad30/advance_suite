import { globalLimiter } from "@middlewares/rate-limit.middleware";
import { type Express, Router } from "express";
import catalogR from "./catalog.routes";
import contentR from "./content.routes";
import demoR from "./demo.routes";
import ownerR from "./owner.routes";
import productsR from "./products.routes";
import searchR from "./search.routes";
import systemR from "./system.routes";
import wholesaleR from "./wholesale.routes";

//* Every area router is mounted on one /api router; each milestone adds its router here
export const setupRouter = (app: Express) => {
	const api = Router();
	api.use(globalLimiter);
	api.use(systemR);
	api.use(catalogR);
	api.use(productsR);
	api.use(searchR);
	api.use(contentR);
	api.use(wholesaleR);
	api.use(demoR);
	api.use(ownerR);
	app.use("/api", api);
};
