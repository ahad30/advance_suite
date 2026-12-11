import configs from "@configs/config";
import { logger } from "@libs/logger";
import pg from "pg";
import { Sequelize } from "sequelize";

//? COUNT(*) and BIGINT come back as strings by default; every count in this API fits in a JS number
pg.types.setTypeParser(pg.types.builtins.INT8, (v) => Number.parseInt(v, 10));

const sequelize = new Sequelize(configs.DB.database, configs.DB.username, configs.DB.password, {
	host: configs.DB.host,
	port: configs.DB.port,
	dialect: "postgres",
	logging: configs.DB.log ? (sql) => logger.debug(sql) : false,
	timezone: "+00:00",
	dialectOptions: configs.DB.ssl ? { ssl: { require: true, rejectUnauthorized: false } } : {},
	pool: { max: configs.DB.poolMax, min: 0, idle: 10_000 },
	define: {
		underscored: true,
		timestamps: true,
	},
});

export const connectToDatabase = async (): Promise<void> => {
	await sequelize.authenticate();
};

export default sequelize;
