import "@models/index";
import sequelize from "@libs/db/connection";
import { seedBase } from "../seeders/base.seed";
import { seedDemo } from "../seeders/demo.seed";

async function main() {
	await seedBase(console.log);
	if (process.argv.includes("--demo")) await seedDemo(console.log);
	console.log("seed finished");
	await sequelize.close();
}

main().catch(async (err) => {
	console.error(err);
	await sequelize.close();
	process.exit(1);
});
