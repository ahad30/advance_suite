import type { MigrationFn } from "@libs/db/migrator";
import { DataTypes, Sequelize } from "sequelize";

//! Frozen once it has run anywhere: allowed values and demo settings are copied here, not imported.
const OLD_INQUIRY_STATUSES = ["new", "quoted", "won", "lost"];
const INQUIRY_STATUSES = ["new", "qualified", "quoting", "quoted", "negotiating", "won", "lost", "archived"];
const REQUEST_TYPES = ["quote", "samples"];
const ATTACHMENT_TYPES = ["application/pdf", "image/png", "image/jpeg"];
const EVENT_TYPES = ["created", "status_changed", "note", "follow_up"];
const ACTOR_ROLES = ["system", "guest", "owner"];

const WHOLESALE_RULES = {
	minPiecesPerLine: 20,
	minPiecesPerSize: 2,
	maxLines: 10,
	maxSampleFabrics: 6,
	draftDays: 30,
	currencies: ["USD", "EUR", "GBP"],
	attachments: { maxFiles: 5, maxFileBytes: 10 * 1024 * 1024, maxTotalBytes: 25 * 1024 * 1024 },
};

const STUDIO_PRICING = {
	base: 89500,
	fabricByWeave: {
		twill: 0,
		sharkskin: 2000,
		hopsack: 2000,
		linen: 0,
		flannel: 3000,
		herringbone: 3000,
		"glen check": 4000,
		windowpane: 4000,
		tartan: 4000,
		boucle: 7000,
		barathea: 6000,
		velvet: 9000,
	},
	lapel: { notch: 0, peak: 4500, shawl: 6000 },
	breasted: { single: 0, double: 8000 },
	buttonMaterial: { horn: 0, corozo: 1500, brass: 3500, "mother-of-pearl": 6000 },
	lining: { solid: 0, contrast: 3500, paisley: 8000 },
	monogram: 2500,
	privateLabel: {
		wovenLabel: 450,
		printedLabel: 250,
		packaging: { "garment-bag": 1200, "gift-box": 2800, "tissue-wrap": 300 },
	},
};

const id = { type: DataTypes.UUID, primaryKey: true, allowNull: false, defaultValue: Sequelize.literal("gen_random_uuid()") };
const timestamps = {
	created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: Sequelize.literal("now()") },
	updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: Sequelize.literal("now()") },
};
const str = (length: number, allowNull = false) => ({ type: DataTypes.STRING(length), allowNull });
const fk = (table: string, onDelete: "CASCADE" | "SET NULL", allowNull = false) => ({
	type: DataTypes.UUID,
	allowNull,
	references: { model: table, key: "id" },
	onUpdate: "CASCADE",
	onDelete,
});
const sqlList = (values: readonly string[]) => values.map((v) => `'${v.replace(/'/g, "''")}'`).join(", ");
const json = (v: unknown) => `'${JSON.stringify(v).replace(/'/g, "''")}'::jsonb`;

const NEW_COLUMNS = [
	"request_type",
	"country",
	"city",
	"website",
	"currency",
	"utm_source",
	"utm_medium",
	"utm_campaign",
	"landing_path",
	"next_follow_up_at",
	"guest_token",
	"idempotency_key",
	"is_demo",
];

export const up: MigrationFn = async ({ context: qi }) => {
	const run = (sql: string) => qi.sequelize.query(sql);
	const t = "bulk_order_inquiries";

	await qi.addColumn(t, "request_type", { type: DataTypes.STRING(32), allowNull: false, defaultValue: "quote" });
	await qi.addColumn(t, "country", str(80, true));
	await qi.addColumn(t, "city", str(120, true));
	await qi.addColumn(t, "website", str(200, true));
	await qi.addColumn(t, "currency", { type: DataTypes.STRING(3), allowNull: false, defaultValue: "USD" });
	await qi.addColumn(t, "utm_source", str(120, true));
	await qi.addColumn(t, "utm_medium", str(120, true));
	await qi.addColumn(t, "utm_campaign", str(120, true));
	await qi.addColumn(t, "landing_path", str(255, true));
	await qi.addColumn(t, "next_follow_up_at", { type: DataTypes.DATEONLY, allowNull: true });
	await qi.addColumn(t, "guest_token", str(64, true));
	await qi.addColumn(t, "idempotency_key", { type: DataTypes.UUID, allowNull: true, unique: true });
	await qi.addColumn(t, "is_demo", { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false });
	await run(`ALTER TABLE ${t} ALTER COLUMN products DROP NOT NULL`);
	await run(`ALTER TABLE ${t} DROP CONSTRAINT ${t}_status_check`);
	await run(`ALTER TABLE ${t} ADD CONSTRAINT ${t}_status_check CHECK (status IN (${sqlList(INQUIRY_STATUSES)}))`);
	await run(`ALTER TABLE ${t} ADD CONSTRAINT ${t}_request_type_check CHECK (request_type IN (${sqlList(REQUEST_TYPES)}))`);
	await run(`ALTER TABLE ${t} DROP CONSTRAINT ${t}_quantity_check`);
	await run(
		`ALTER TABLE ${t} ADD CONSTRAINT ${t}_quantity_check CHECK (quantity > 0 OR (request_type = 'samples' AND quantity = 0))`,
	);
	await qi.addIndex(t, ["guest_token"]);
	await qi.addIndex(t, ["status", "created_at"]);
	await run("CREATE SEQUENCE inquiry_reference_seq");

	await qi.createTable("inquiry_lines", {
		id,
		inquiry_id: fk(t, "CASCADE"),
		position: { type: DataTypes.INTEGER, allowNull: false },
		category_slug: str(140),
		product_id: fk("products", "SET NULL", true),
		product_name: str(200, true),
		fabric_id: fk("fabrics", "SET NULL", true),
		fabric_name: str(120, true),
		colour: str(60, true),
		style: str(160, true),
		size_breakdown: { type: DataTypes.JSONB, allowNull: false },
		quantity: { type: DataTypes.INTEGER, allowNull: false },
		customisation: { type: DataTypes.JSONB, allowNull: true },
		notes: { type: DataTypes.TEXT, allowNull: true },
		...timestamps,
	});
	await run("ALTER TABLE inquiry_lines ADD CONSTRAINT inquiry_lines_quantity_check CHECK (quantity > 0)");
	await qi.addIndex("inquiry_lines", ["inquiry_id", "position"], { unique: true });

	await qi.createTable("inquiry_samples", {
		id,
		inquiry_id: fk(t, "CASCADE"),
		fabric_id: fk("fabrics", "SET NULL", true),
		fabric_name: str(120),
		...timestamps,
	});
	await qi.addIndex("inquiry_samples", ["inquiry_id", "fabric_id"], { unique: true });

	await qi.createTable("inquiry_attachments", {
		id,
		inquiry_id: fk(t, "CASCADE", true),
		guest_token: str(64),
		original_name: str(255),
		stored_name: { ...str(80), unique: true },
		mime_type: str(60),
		size_bytes: { type: DataTypes.INTEGER, allowNull: false },
		sha256: { type: DataTypes.CHAR(64), allowNull: false },
		...timestamps,
	});
	await run(
		`ALTER TABLE inquiry_attachments ADD CONSTRAINT inquiry_attachments_mime_type_check CHECK (mime_type IN (${sqlList(ATTACHMENT_TYPES)}))`,
	);
	await run("ALTER TABLE inquiry_attachments ADD CONSTRAINT inquiry_attachments_size_bytes_check CHECK (size_bytes > 0)");
	await qi.addIndex("inquiry_attachments", ["guest_token"]);

	await qi.createTable("inquiry_drafts", {
		id,
		guest_token: { ...str(64), unique: true },
		payload: { type: DataTypes.JSONB, allowNull: false },
		expires_at: { type: DataTypes.DATE, allowNull: false },
		...timestamps,
	});
	await qi.addIndex("inquiry_drafts", ["expires_at"]);

	await qi.createTable("inquiry_events", {
		id,
		inquiry_id: fk(t, "CASCADE"),
		type: str(32),
		from_status: str(32, true),
		to_status: str(32, true),
		actor_role: str(32),
		note: { type: DataTypes.TEXT, allowNull: true },
		...timestamps,
	});
	await run(`ALTER TABLE inquiry_events ADD CONSTRAINT inquiry_events_type_check CHECK (type IN (${sqlList(EVENT_TYPES)}))`);
	await run(
		`ALTER TABLE inquiry_events ADD CONSTRAINT inquiry_events_actor_role_check CHECK (actor_role IN (${sqlList(ACTOR_ROLES)}))`,
	);
	await qi.addIndex("inquiry_events", ["inquiry_id", "created_at"]);

	await run(
		`INSERT INTO settings (key, value) VALUES ('wholesale_rules', ${json(WHOLESALE_RULES)}), ('studio_pricing', ${json(STUDIO_PRICING)})
		 ON CONFLICT (key) DO NOTHING`,
	);
};

export const down: MigrationFn = async ({ context: qi }) => {
	const run = (sql: string) => qi.sequelize.query(sql);
	const t = "bulk_order_inquiries";

	//! fails loudly, rather than losing data, if any inquiry already uses a W1b-only status, request type or empty products list
	await run(`ALTER TABLE ${t} DROP CONSTRAINT ${t}_status_check`);
	await run(`ALTER TABLE ${t} ADD CONSTRAINT ${t}_status_check CHECK (status IN (${sqlList(OLD_INQUIRY_STATUSES)}))`);
	await run(`ALTER TABLE ${t} DROP CONSTRAINT ${t}_quantity_check`);
	await run(`ALTER TABLE ${t} ADD CONSTRAINT ${t}_quantity_check CHECK (quantity > 0)`);
	await run(`ALTER TABLE ${t} ALTER COLUMN products SET NOT NULL`);

	await run("DELETE FROM settings WHERE key IN ('wholesale_rules', 'studio_pricing')");
	for (const table of ["inquiry_events", "inquiry_drafts", "inquiry_attachments", "inquiry_samples", "inquiry_lines"]) {
		await qi.dropTable(table);
	}
	await run("DROP SEQUENCE IF EXISTS inquiry_reference_seq");
	await run(`ALTER TABLE ${t} DROP CONSTRAINT ${t}_request_type_check`);
	await qi.removeIndex(t, ["status", "created_at"]);
	await qi.removeIndex(t, ["guest_token"]);
	for (const column of NEW_COLUMNS) await qi.removeColumn(t, column);
};
