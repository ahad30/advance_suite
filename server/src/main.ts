import configs from "@configs/config";
import sequelize, { connectToDatabase } from "@libs/db/connection";
import { migrator } from "@libs/db/migrator";
import { logger } from "@libs/logger";
import { buildApp } from "@libs/server/app";
import { AttachmentServ } from "@modules/wholesale/services/attachment.serv";
import { DraftServ } from "@modules/wholesale/services/draft.serv";
import { seedBase } from "./seeders/base.seed";
import { seedDemo } from "./seeders/demo.seed";

async function start() {
	await connectToDatabase();
	logger.info(`database ${configs.DB.database}@${configs.DB.host} connected`);

	//? for Docker and single-box hosting; otherwise run `npm run db:migrate` yourself
	if (configs.RUN_MIGRATIONS) {
		const applied = await migrator.up();
		logger.info(applied.length ? `applied migrations: ${applied.map((m) => m.name).join(", ")}` : "migrations up to date");
		await seedBase((msg) => logger.info(msg));
		if (configs.SEED_DEMO) await seedDemo((msg) => logger.info(msg));
	}

	const cleanup = async () => {
		const [drafts, files] = await Promise.all([DraftServ.cleanupExpired(), AttachmentServ.cleanupAbandoned()]);
		if (drafts || files) logger.info(`cleanup: ${drafts} expired drafts, ${files} abandoned attachments removed`);
	};
	const runCleanup = () => void cleanup().catch((err) => logger.warn({ err }, "draft cleanup failed"));
	runCleanup();
	setInterval(runCleanup, 60 * 60 * 1000).unref();

	const server = buildApp().listen(configs.PORT, () =>
		logger.info(`server listening on http://localhost:${configs.PORT} (${configs.ENV})`),
	);

	const shutdown = (signal: string) => {
		logger.info(`${signal} received, shutting down`);
		server.close(() => {
			sequelize.close().finally(() => process.exit(0));
		});
	};
	process.on("SIGTERM", () => shutdown("SIGTERM"));
	process.on("SIGINT", () => shutdown("SIGINT"));
}

process.on("unhandledRejection", (reason) => logger.error({ err: reason }, "unhandledRejection"));

start().catch((err) => {
	logger.fatal({ err }, "server failed to start");
	process.exit(1);
});
