import { RootCtrl } from "@modules/root.ctrl";
import { Router } from "express";

const { CategoryCtrl, CollectionCtrl, FabricCtrl } = RootCtrl;
const catalogR: Router = Router();

catalogR.get("/categories", CategoryCtrl.index);
catalogR.get("/collections", CollectionCtrl.index);
catalogR.get("/collections/:slug", CollectionCtrl.show);
catalogR.get("/fabrics", FabricCtrl.index);
catalogR.get("/fabrics/:slug", FabricCtrl.show);

export default catalogR;
