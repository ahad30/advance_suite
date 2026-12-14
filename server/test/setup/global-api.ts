import configs from "@configs/config";
import sequelize from "@libs/db/connection";
import { migrator } from "@libs/db/migrator";
import { assertTestTarget } from "@libs/db/test-guard";
import "@models/index";
import fs from "fs";
import pg from "pg";
import { seedBase } from "../../src/seeders/base.seed";
import { seedDemo } from "../../src/seeders/demo.seed";

const INVALID_CATALOG_NAME = "3D000";

//? Some local servers have no "postgres" database; template1 always exists
async function connectMaintenance(options: pg.ClientConfig): Promise<pg.Client> {
	for (const database of ["postgres", "template1"]) {
		const client = new pg.Client({ ...options, database });
		try {
			await client.connect();
			return client;
		} catch (err) {
			await client.end().catch(() => undefined);
			if ((err as { code?: string }).code !== INVALID_CATALOG_NAME || database === "template1") throw err;
		}
	}
	throw new Error("unreachable");
}

//* Wipes, migrates and seeds the DB_* database, so it only runs against a throwaway one (CI's advance_suite_test).
export default async function setup() {
	const { host, port, username, password, database } = configs.DB;
	try {
		assertTestTarget({ host, database });
	} catch (err) {
		//? Vitest's error formatter crashes on errors thrown from globalSetup, hiding the reason
		console.error(`\n${(err as Error).message}\n`);
		throw err;
	}

	const admin = await connectMaintenance({ host, port, user: username, password });
	const exists = await admin.query("SELECT 1 FROM pg_database WHERE datname = $1", [database]);
	if (exists.rowCount === 0) await admin.query(`CREATE DATABASE "${database}"`);
	await admin.end();

	fs.rmSync(configs.PUBLIC_DIR, { recursive: true, force: true });
	fs.rmSync(configs.PRIVATE_DIR, { recursive: true, force: true });

	await sequelize.query("DROP SCHEMA public CASCADE; CREATE SCHEMA public;");
	await migrator.up();
	await seedBase();
	await seedDemo();
	await sequelize.close();
}
