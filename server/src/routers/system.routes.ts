import { RootCtrl } from "@modules/root.ctrl";
import { Router } from "express";

const { HealthCtrl } = RootCtrl;
const systemR: Router = Router();

systemR.get("/health", HealthCtrl.show);

export default systemR;
