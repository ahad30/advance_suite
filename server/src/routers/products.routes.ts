import { formLimiter } from "@middlewares/rate-limit.middleware";
import { RootCtrl } from "@modules/root.ctrl";
import { Router } from "express";

const { ProductCtrl, ReviewCtrl } = RootCtrl;
const productsR: Router = Router();

//? /facets must be registered before /:slug, or "facets" is read as a product slug
productsR.get("/products", ProductCtrl.index);
productsR.get("/products/facets", ProductCtrl.facets);
productsR.get("/products/:slug", ProductCtrl.show);
productsR.get("/products/:slug/related", ProductCtrl.related);
productsR.get("/products/:slug/complete-the-look", ProductCtrl.completeTheLook);
productsR.get("/products/:slug/reviews", ReviewCtrl.index);
productsR.post("/products/:slug/reviews", formLimiter, ReviewCtrl.store);

export default productsR;
