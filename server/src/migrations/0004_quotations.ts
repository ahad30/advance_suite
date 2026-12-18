import type { MigrationFn } from "@libs/db/migrator";
import { DataTypes, Sequelize } from "sequelize";

//! Frozen once it has run anywhere: allowed values are copied here, not imported.
const QUOTATION_STATUSES = ["draft", "sent", "accepted", "declined", "expired", "superseded"];
const OLD_EVENT_TYPES = ["created", "status_changed", "note", "follow_up"];
const EVENT_TYPES = [...OLD_EVENT_TYPES, "quotation"];

const id = { type: DataTypes.UUID, primaryKey: true, allowNull: false, defaultValue: Sequelize.literal("gen_random_uuid()") };
const timestamps = {
	created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: Sequelize.literal("now()") },
	updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: Sequelize.literal("now()") },
};
const cents = { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 };
const fk = (table: string) => ({
	type: DataTypes.UUID,
	allowNull: false,
	references: { model: table, key: "id" },
	onDelete: "CASCADE",
	onUpdate: "CASCADE",
});
const sqlList = (values: readonly string[]) => values.map((v) => `'${v.replace(/'/g, "''")}'`).join(", ");

//? one statement, so a failed check leaves the old constraint in place
const swapEventTypes = (run: (sql: string) => Promise<unknown>, types: readonly string[]) =>
	run(
		`ALTER TABLE inquiry_events DROP CONSTRAINT inquiry_events_type_check, ADD CONSTRAINT inquiry_events_type_check CHECK (type IN (${sqlList(types)}))`,
	);

export const up: MigrationFn = async ({ context: qi }) => {
	const run = (sql: string) => qi.sequelize.query(sql);

	await qi.createTable("quotations", {
		id,
		inquiry_id: fk("bulk_order_inquiries"),
		revision: { type: DataTypes.INTEGER, allowNull: false },
		status: { type: DataTypes.STRING(32), allowNull: false, defaultValue: "draft" },
		currency: { type: DataTypes.STRING(3), allowNull: false },
		valid_until: { type: DataTypes.DATEONLY, allowNull: false },
		discount_bps: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
		subtotal: cents,
		discount: cents,
		shipping: cents,
		total: cents,
		notes: { type: DataTypes.TEXT, allowNull: true },
		sent_at: { type: DataTypes.DATE, allowNull: true },
		...timestamps,
	});
	await run(`ALTER TABLE quotations ADD CONSTRAINT quotations_status_check CHECK (status IN (${sqlList(QUOTATION_STATUSES)}))`);
	await run("ALTER TABLE quotations ADD CONSTRAINT quotations_revision_check CHECK (revision > 0)");
	await run("ALTER TABLE quotations ADD CONSTRAINT quotations_discount_bps_check CHECK (discount_bps BETWEEN 0 AND 10000)");
	await run(
		"ALTER TABLE quotations ADD CONSTRAINT quotations_money_check CHECK (subtotal >= 0 AND discount >= 0 AND shipping >= 0 AND total >= 0)",
	);
	await qi.addIndex("quotations", ["inquiry_id", "revision"], { unique: true });
	await qi.addIndex("quotations", ["status"]);

	await qi.createTable("quotation_lines", {
		id,
		quotation_id: fk("quotations"),
		position: { type: DataTypes.INTEGER, allowNull: false },
		description: { type: DataTypes.STRING(300), allowNull: false },
		quantity: { type: DataTypes.INTEGER, allowNull: false },
		unit_price: cents,
		line_total: cents,
		...timestamps,
	});
	await run("ALTER TABLE quotation_lines ADD CONSTRAINT quotation_lines_quantity_check CHECK (quantity > 0)");
	await run(
		"ALTER TABLE quotation_lines ADD CONSTRAINT quotation_lines_money_check CHECK (unit_price >= 0 AND line_total >= 0)",
	);
	await qi.addIndex("quotation_lines", ["quotation_id", "position"]);

	await swapEventTypes(run, EVENT_TYPES);
};

export const down: MigrationFn = async ({ context: qi }) => {
	const run = (sql: string) => qi.sequelize.query(sql);

	//! fails loudly, rather than losing history, if any quotation event has been recorded
	await swapEventTypes(run, OLD_EVENT_TYPES);
	await qi.dropTable("quotation_lines");
	await qi.dropTable("quotations");
};
