import "@models/index";
import configs from "@configs/config";
import sequelize from "@libs/db/connection";
import { migrator } from "@libs/db/migrator";
import { assertLocalHost } from "@libs/db/test-guard";
import { seedBase } from "../seeders/base.seed";
import { seedDemo } from "../seeders/demo.seed";

//! drops every table; refuses production and any database not on this machine
async function main() {
	if (configs.IS_PROD) throw new Error("db:reset refuses to run with NODE_ENV=production");
	assertLocalHost(configs.DB.host);
	await sequelize.query("DROP SCHEMA public CASCADE; CREATE SCHEMA public;");
	const applied = await migrator.up();
	console.log(`applied ${applied.map((m) => m.name).join(", ")}`);
	await seedBase(console.log);
	await seedDemo(console.log);
	console.log(`reset finished: ${configs.DB.database}@${configs.DB.host}`);
	await sequelize.close();
}

main().catch(async (err) => {
	console.error(err);
	await sequelize.close();
	process.exit(1);
});
