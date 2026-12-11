import configs from "@configs/config";
import sequelize from "@libs/db/connection";

export interface HealthReport {
	status: "ok";
	app: string;
	env: string;
	database: "connected";
	time: string;
}

/** Confirms the database answers; a failure propagates as a 500 so load balancers mark the instance unhealthy. */
async function check(): Promise<HealthReport> {
	await sequelize.authenticate();
	return { status: "ok", app: configs.APP_NAME, env: configs.ENV, database: "connected", time: new Date().toISOString() };
}

export const HealthServ = { check };
