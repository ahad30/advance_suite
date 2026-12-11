import path from "path";
import { type QueryInterface } from "sequelize";
import { SequelizeStorage, Umzug } from "umzug";
import sequelize from "@libs/db/connection";
import { logger } from "@libs/logger";

export type MigrationFn = (params: { context: QueryInterface }) => Promise<void>;

//? the glob matches .ts under tsx/vitest and .js once compiled to dist
export const migrator = new Umzug({
	migrations: {
		glob: ["migrations/*.{js,ts}", { cwd: path.resolve(__dirname, "../.."), ignore: ["**/*.d.ts", "**/*.map"] }],
		//! stored without the extension so dev (.ts) and prod (.js) agree on what already ran
		resolve: ({ name, path: filePath, context }) => {
			// eslint-disable-next-line @typescript-eslint/no-require-imports
			const mod = require(filePath!) as { up: MigrationFn; down: MigrationFn };
			return {
				name: name.replace(/\.(ts|js)$/, ""),
				up: () => mod.up({ context }),
				down: () => mod.down({ context }),
			};
		},
	},
	context: sequelize.getQueryInterface(),
	storage: new SequelizeStorage({ sequelize, tableName: "schema_migrations" }),
	logger: {
		info: (msg) => logger.info(msg),
		warn: (msg) => logger.warn(msg),
		error: (msg) => logger.error(msg),
		debug: (msg) => logger.debug(msg),
	},
});
