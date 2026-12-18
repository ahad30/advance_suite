import { DemoCtrl } from "@modules/demo/demo.ctrl";
import { Router } from "express";

const demoR: Router = Router();

demoR.get("/demo/role", DemoCtrl.showRole);
demoR.put("/demo/role", DemoCtrl.setRole);

export default demoR;
