import { RootCtrl } from "@modules/root.ctrl";
import { Router } from "express";

const { SearchCtrl } = RootCtrl;
const searchR: Router = Router();

searchR.get("/search/suggest", SearchCtrl.suggest);

export default searchR;
