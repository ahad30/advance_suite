import { HealthServ } from "@modules/system/services/health.serv";
import { sendOk } from "@utils/server/response";
import type { Request, Response } from "express";

export const HealthCtrl = {
	show: async (_req: Request, res: Response) => sendOk(res, { data: await HealthServ.check() }),
};
