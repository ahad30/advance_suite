import "@models/index";
import sequelize from "@libs/db/connection";
import { migrator } from "@libs/db/migrator";

async function main() {
	const direction = process.argv[2] ?? "up";
	if (direction === "down") {
		const done = await migrator.down();
		console.log(done.length ? `rolled back ${done.map((m) => m.name).join(", ")}` : "nothing to roll back");
	} else {
		const done = await migrator.up();
		console.log(done.length ? `applied ${done.map((m) => m.name).join(", ")}` : "database is up to date");
	}
	await sequelize.close();
}

main().catch(async (err) => {
	console.error(err);
	await sequelize.close();
	process.exit(1);
});
