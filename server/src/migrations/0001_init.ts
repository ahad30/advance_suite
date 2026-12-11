import type { MigrationFn } from "@libs/db/migrator";
import { DataTypes, type QueryInterface, Sequelize } from "sequelize";

//! Frozen once it has run anywhere, so the allowed values are copied here rather than imported; changes go in 0002_*.
const FIT_KEYS = ["slim", "regular", "classic"];
const PRODUCT_STATUSES = ["draft", "active", "archived"];
const IMAGE_TYPES = ["front", "back", "detail", "lifestyle"];
const SIZES = [
	...["36R", "38R", "40R", "42R", "44R", "46R", "48R", "38S", "40S", "42S", "40L", "42L", "44L", "46L", "48L"],
	...["28", "30", "32", "34", "36", "38", "40", "42"],
	...["14.5", "15", "15.5", "16", "16.5", "17", "17.5"],
	"OS",
];
const FIT_FEEDBACK_KEYS = ["small", "true", "large"];
const COUPON_TYPES = ["percent", "fixed"];
const CART_STATUSES = ["active", "merged", "converted"];
const ORDER_STATUS_KEYS = ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"];
const PAYMENT_METHOD_KEYS = ["cod", "stripe", "sslcommerz"];
const PAYMENT_STATUS_KEYS = ["unpaid", "paid", "refunded", "failed"];
const DELIVERY_METHOD_KEYS = ["standard", "express"];
const MEASUREMENT_UNIT_KEYS = ["cm", "in"];
const MTM_STATUSES = ["new", "contacted", "fitting_booked", "in_production", "completed", "cancelled"];
const BUSINESS_TYPE_KEYS = ["retailer", "corporate", "wedding", "hospitality", "other"];
const INQUIRY_STATUSES = ["new", "quoted", "won", "lost"];
const CONTACT_STATUSES = ["new", "replied", "closed"];

const id = { type: DataTypes.UUID, primaryKey: true, allowNull: false, defaultValue: Sequelize.literal("gen_random_uuid()") };
const timestamps = {
	created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: Sequelize.literal("now()") },
	updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: Sequelize.literal("now()") },
};
const softDelete = { deleted_at: { type: DataTypes.DATE, allowNull: true } };
const str = (length: number, allowNull = false) => ({ type: DataTypes.STRING(length), allowNull });
const text = (allowNull = false) => ({ type: DataTypes.TEXT, allowNull });
const int = (allowNull = false, defaultValue?: number) => ({
	type: DataTypes.INTEGER,
	allowNull,
	...(defaultValue === undefined ? {} : { defaultValue }),
});
const bool = (defaultValue: boolean) => ({ type: DataTypes.BOOLEAN, allowNull: false, defaultValue });
const keyCol = (allowNull = false, defaultValue?: string) => ({
	type: DataTypes.STRING(32),
	allowNull,
	...(defaultValue === undefined ? {} : { defaultValue }),
});
const fk = (table: string, onDelete: "CASCADE" | "SET NULL" | "RESTRICT", allowNull = false) => ({
	type: DataTypes.UUID,
	allowNull,
	references: { model: table, key: "id" },
	onUpdate: "CASCADE",
	onDelete,
});

const sqlList = (values: readonly string[]) => values.map((v) => `'${v.replace(/'/g, "''")}'`).join(", ");

async function check(qi: QueryInterface, table: string, name: string, condition: string) {
	await qi.sequelize.query(`ALTER TABLE ${table} ADD CONSTRAINT ${table}_${name}_check CHECK (${condition})`);
}

const oneOfCheck = (qi: QueryInterface, table: string, column: string, values: readonly string[]) =>
	check(qi, table, column, `${column} IN (${sqlList(values)})`);

const nullableOneOfCheck = (qi: QueryInterface, table: string, column: string, values: readonly string[]) =>
	check(qi, table, column, `${column} IS NULL OR ${column} IN (${sqlList(values)})`);

export const up: MigrationFn = async ({ context: qi }) => {
	const run = (sql: string) => qi.sequelize.query(sql);

	await run("CREATE EXTENSION IF NOT EXISTS pg_trgm");

	await qi.createTable("settings", {
		key: { type: DataTypes.STRING(64), primaryKey: true, allowNull: false },
		value: { type: DataTypes.JSONB, allowNull: false },
		...timestamps,
	});

	await qi.createTable("categories", {
		id,
		name: str(120),
		slug: { ...str(140), unique: true },
		description: text(true),
		image: str(255, true),
		sort_order: int(false, 0),
		is_active: bool(true),
		...timestamps,
		...softDelete,
	});

	await qi.createTable("collections", {
		id,
		name: str(120),
		slug: { ...str(140), unique: true },
		description: text(true),
		hero_image: str(255, true),
		is_featured: bool(false),
		sort_order: int(false, 0),
		...timestamps,
		...softDelete,
	});

	await qi.createTable("fabrics", {
		id,
		name: str(120),
		slug: { ...str(140), unique: true },
		mill: str(120),
		origin: str(80),
		composition: str(160),
		weight_gsm: int(),
		weave: str(60),
		season: str(40),
		color: str(60),
		color_hex: str(7),
		swatch_image: str(255, true),
		description: text(true),
		care_notes: text(true),
		...timestamps,
		...softDelete,
	});
	await check(qi, "fabrics", "weight_gsm", "weight_gsm BETWEEN 50 AND 800");

	await qi.createTable("products", {
		id,
		title: str(160),
		slug: { ...str(180), unique: true },
		short_description: str(300),
		description: text(),
		category_id: fk("categories", "RESTRICT"),
		fabric_id: fk("fabrics", "SET NULL", true),
		base_price: int(),
		compare_at_price: int(true),
		currency: { ...str(3), defaultValue: "USD" },
		fit: keyCol(false, "regular"),
		lapel_style: str(60, true),
		closure: str(60, true),
		lining: str(60, true),
		origin: str(80, true),
		tags: { type: DataTypes.ARRAY(DataTypes.STRING), allowNull: false, defaultValue: [] },
		is_featured: bool(false),
		is_new: bool(false),
		status: keyCol(false, "draft"),
		popularity: int(false, 0),
		rating_avg: { type: DataTypes.DECIMAL(3, 2), allowNull: false, defaultValue: 0 },
		rating_count: int(false, 0),
		seo_title: str(70, true),
		seo_description: str(160, true),
		search_vector: { type: "TSVECTOR", allowNull: true },
		...timestamps,
		...softDelete,
	});
	await oneOfCheck(qi, "products", "fit", FIT_KEYS);
	await oneOfCheck(qi, "products", "status", PRODUCT_STATUSES);
	await check(qi, "products", "base_price", "base_price >= 0");
	await check(qi, "products", "compare_at_price", "compare_at_price IS NULL OR compare_at_price > base_price");
	await check(qi, "products", "rating_avg", "rating_avg BETWEEN 0 AND 5");

	await qi.createTable("product_images", {
		id,
		product_id: fk("products", "CASCADE"),
		url: str(255),
		alt: str(200),
		position: int(false, 0),
		type: keyCol(false, "front"),
		width: int(true),
		height: int(true),
		blur_data_url: text(true),
		...timestamps,
		...softDelete,
	});
	await oneOfCheck(qi, "product_images", "type", IMAGE_TYPES);

	await qi.createTable("product_variants", {
		id,
		product_id: fk("products", "CASCADE"),
		sku: { ...str(64), unique: true },
		size: str(16),
		color: str(60),
		color_hex: str(7),
		stock: int(false, 0),
		price_override: int(true),
		...timestamps,
		...softDelete,
	});
	await oneOfCheck(qi, "product_variants", "size", SIZES);
	await check(qi, "product_variants", "stock", "stock >= 0");
	await check(qi, "product_variants", "price_override", "price_override IS NULL OR price_override >= 0");

	await qi.createTable("product_collections", {
		product_id: { ...fk("products", "CASCADE"), primaryKey: true },
		collection_id: { ...fk("collections", "CASCADE"), primaryKey: true },
		position: int(false, 0),
		...timestamps,
	});

	await qi.createTable("reviews", {
		id,
		product_id: fk("products", "CASCADE"),
		user_id: { type: DataTypes.UUID, allowNull: true },
		author_name: str(80),
		author_email: str(160, true),
		rating: { type: DataTypes.SMALLINT, allowNull: false },
		title: str(120),
		body: text(),
		fit_feedback: keyCol(true),
		is_verified: bool(false),
		is_approved: bool(false),
		...timestamps,
	});
	await check(qi, "reviews", "rating", "rating BETWEEN 1 AND 5");
	await nullableOneOfCheck(qi, "reviews", "fit_feedback", FIT_FEEDBACK_KEYS);

	await qi.createTable("coupons", {
		id,
		code: { ...str(40), unique: true },
		type: keyCol(),
		value: int(),
		min_subtotal: int(false, 0),
		starts_at: { type: DataTypes.DATE, allowNull: true },
		ends_at: { type: DataTypes.DATE, allowNull: true },
		usage_limit: int(true),
		used_count: int(false, 0),
		is_active: bool(true),
		...timestamps,
	});
	await oneOfCheck(qi, "coupons", "type", COUPON_TYPES);
	await check(qi, "coupons", "value", "value > 0 AND (type <> 'percent' OR value <= 100)");
	await check(qi, "coupons", "used_count", "used_count >= 0 AND (usage_limit IS NULL OR used_count <= usage_limit)");
	await check(qi, "coupons", "code", "code = upper(code)");

	await qi.createTable("carts", {
		id,
		guest_token: str(64, true),
		user_id: { type: DataTypes.UUID, allowNull: true },
		coupon_id: fk("coupons", "SET NULL", true),
		status: keyCol(false, "active"),
		...timestamps,
	});
	await oneOfCheck(qi, "carts", "status", CART_STATUSES);
	await check(qi, "carts", "owner", "guest_token IS NOT NULL OR user_id IS NOT NULL");

	await qi.createTable("cart_items", {
		id,
		cart_id: fk("carts", "CASCADE"),
		variant_id: fk("product_variants", "CASCADE"),
		quantity: int(),
		unit_price: int(),
		...timestamps,
	});
	await check(qi, "cart_items", "quantity", "quantity BETWEEN 1 AND 99");

	await qi.createTable("wishlists", {
		id,
		guest_token: str(64, true),
		user_id: { type: DataTypes.UUID, allowNull: true },
		...timestamps,
	});
	await check(qi, "wishlists", "owner", "guest_token IS NOT NULL OR user_id IS NOT NULL");

	await qi.createTable("wishlist_items", {
		id,
		wishlist_id: fk("wishlists", "CASCADE"),
		product_id: fk("products", "CASCADE"),
		...timestamps,
	});

	await qi.createTable("addresses", {
		id,
		user_id: { type: DataTypes.UUID, allowNull: true },
		full_name: str(120),
		line1: str(200),
		line2: str(200, true),
		city: str(100),
		region: str(100, true),
		postal_code: str(20),
		country: str(2),
		phone: str(30, true),
		...timestamps,
	});
	await check(qi, "addresses", "country", "country ~ '^[A-Z]{2}$'");

	await run("CREATE SEQUENCE order_number_seq START 1001");

	await qi.createTable("orders", {
		id,
		order_number: { ...str(24), unique: true },
		user_id: { type: DataTypes.UUID, allowNull: true },
		guest_token: str(64, true),
		status: keyCol(false, "pending"),
		subtotal: int(),
		shipping: int(),
		discount: int(false, 0),
		tax: int(false, 0),
		total: int(),
		currency: { ...str(3), defaultValue: "USD" },
		payment_method: keyCol(),
		payment_status: keyCol(false, "unpaid"),
		delivery_method: keyCol(),
		contact_email: str(160),
		contact_phone: str(30, true),
		shipping_address_id: fk("addresses", "RESTRICT"),
		billing_address_id: fk("addresses", "RESTRICT"),
		coupon_id: fk("coupons", "SET NULL", true),
		coupon_code: str(40, true),
		notes: text(true),
		placed_at: { type: DataTypes.DATE, allowNull: false, defaultValue: Sequelize.literal("now()") },
		...timestamps,
	});
	await oneOfCheck(qi, "orders", "status", ORDER_STATUS_KEYS);
	await oneOfCheck(qi, "orders", "payment_method", PAYMENT_METHOD_KEYS);
	await oneOfCheck(qi, "orders", "payment_status", PAYMENT_STATUS_KEYS);
	await oneOfCheck(qi, "orders", "delivery_method", DELIVERY_METHOD_KEYS);
	await check(qi, "orders", "totals", "subtotal >= 0 AND shipping >= 0 AND discount >= 0 AND tax >= 0 AND total >= 0");
	await check(qi, "orders", "total_sum", "total = subtotal - discount + shipping + tax");

	await qi.createTable("order_items", {
		id,
		order_id: fk("orders", "CASCADE"),
		variant_id: fk("product_variants", "SET NULL", true),
		product_id: fk("products", "SET NULL", true),
		title: str(160),
		sku: str(64),
		size: str(16),
		color: str(60),
		image: str(255, true),
		unit_price: int(),
		quantity: int(),
		line_total: int(),
		...timestamps,
	});
	await check(qi, "order_items", "line_total", "quantity > 0 AND unit_price >= 0 AND line_total = unit_price * quantity");

	await qi.createTable("measurement_profiles", {
		id,
		user_id: { type: DataTypes.UUID, allowNull: true },
		guest_token: str(64, true),
		name: str(80),
		unit: keyCol(false, "cm"),
		measurements: { type: DataTypes.JSONB, allowNull: false },
		height_cm: int(true),
		weight_kg: int(true),
		fit_preference: keyCol(true),
		...timestamps,
	});
	await oneOfCheck(qi, "measurement_profiles", "unit", MEASUREMENT_UNIT_KEYS);
	await nullableOneOfCheck(qi, "measurement_profiles", "fit_preference", FIT_KEYS);

	await qi.createTable("mtm_requests", {
		id,
		reference: { ...str(24), unique: true },
		fabric_id: fk("fabrics", "RESTRICT"),
		measurement_profile_id: fk("measurement_profiles", "RESTRICT"),
		style: { type: DataTypes.JSONB, allowNull: false },
		lining: str(60),
		monogram: str(4, true),
		estimated_price: int(),
		preferred_fitting_date: { type: DataTypes.DATEONLY, allowNull: true },
		contact_name: str(120),
		contact_email: str(160),
		contact_phone: str(30, true),
		notes: text(true),
		status: keyCol(false, "new"),
		...timestamps,
	});
	await oneOfCheck(qi, "mtm_requests", "status", MTM_STATUSES);

	await qi.createTable("bulk_order_inquiries", {
		id,
		reference: { ...str(24), unique: true },
		company: str(160),
		contact_name: str(120),
		email: str(160),
		phone: str(30, true),
		business_type: keyCol(),
		quantity: int(),
		products: { type: DataTypes.JSONB, allowNull: false },
		deadline: { type: DataTypes.DATEONLY, allowNull: true },
		private_label: bool(false),
		custom_packaging: bool(false),
		samples_first: bool(false),
		notes: text(true),
		status: keyCol(false, "new"),
		...timestamps,
	});
	await oneOfCheck(qi, "bulk_order_inquiries", "business_type", BUSINESS_TYPE_KEYS);
	await oneOfCheck(qi, "bulk_order_inquiries", "status", INQUIRY_STATUSES);
	await check(qi, "bulk_order_inquiries", "quantity", "quantity > 0");

	await qi.createTable("journal_posts", {
		id,
		title: str(200),
		slug: { ...str(220), unique: true },
		excerpt: str(400),
		cover_image: str(255, true),
		body: text(),
		tags: { type: DataTypes.ARRAY(DataTypes.STRING), allowNull: false, defaultValue: [] },
		author: str(120),
		reading_minutes: int(),
		published_at: { type: DataTypes.DATE, allowNull: true },
		...timestamps,
		...softDelete,
	});

	await qi.createTable("newsletter_subscribers", {
		id,
		email: str(160),
		source: str(40, true),
		confirmed_at: { type: DataTypes.DATE, allowNull: true },
		unsubscribed_at: { type: DataTypes.DATE, allowNull: true },
		...timestamps,
	});
	await run("CREATE UNIQUE INDEX newsletter_subscribers_email_lower_unique ON newsletter_subscribers (lower(email))");

	await qi.createTable("contact_messages", {
		id,
		name: str(120),
		email: str(160),
		subject: str(160, true),
		message: text(),
		status: keyCol(false, "new"),
		...timestamps,
	});
	await oneOfCheck(qi, "contact_messages", "status", CONTACT_STATUSES);

	// ---- indexes ----
	await qi.addIndex("categories", ["sort_order"]);
	await qi.addIndex("collections", ["is_featured", "sort_order"]);
	await qi.addIndex("products", ["category_id"]);
	await qi.addIndex("products", ["fabric_id"]);
	await qi.addIndex("products", ["base_price"]);
	await qi.addIndex("products", ["created_at"]);
	await qi.addIndex("products", ["status"]);
	await qi.addIndex("products", ["is_featured", "status"]);
	await qi.addIndex("products", ["popularity"]);
	await qi.addIndex("product_images", ["product_id", "position"]);
	await qi.addIndex("product_variants", ["product_id", "size"]);
	await qi.addIndex("product_variants", ["stock"]);
	await qi.addIndex("product_collections", ["collection_id", "position"]);
	await qi.addIndex("reviews", ["product_id", "is_approved", "created_at"]);
	await qi.addIndex("cart_items", ["cart_id", "variant_id"], { unique: true });
	await qi.addIndex("carts", ["user_id"]);
	await qi.addIndex("wishlist_items", ["wishlist_id", "product_id"], { unique: true });
	await qi.addIndex("wishlists", ["user_id"]);
	await qi.addIndex("orders", ["contact_email", "order_number"]);
	await qi.addIndex("orders", ["guest_token"]);
	await qi.addIndex("orders", ["user_id"]);
	await qi.addIndex("order_items", ["order_id"]);
	await qi.addIndex("journal_posts", ["published_at"]);
	//? one live guest cart/wishlist per token; Phase 2's merge marks the guest cart "merged" and keys by user_id
	await run(
		"CREATE UNIQUE INDEX carts_guest_token_active_unique ON carts (guest_token) WHERE user_id IS NULL AND status = 'active'",
	);
	await run("CREATE UNIQUE INDEX wishlists_guest_token_unique ON wishlists (guest_token) WHERE user_id IS NULL");
	await run("CREATE INDEX products_search_vector_idx ON products USING GIN (search_vector)");
	await run("CREATE INDEX products_title_trgm_idx ON products USING GIN (title gin_trgm_ops)");
	await run("CREATE INDEX categories_name_trgm_idx ON categories USING GIN (name gin_trgm_ops)");
	await run("CREATE INDEX fabrics_name_trgm_idx ON fabrics USING GIN (name gin_trgm_ops)");

	// ---- full-text search ----
	//? a trigger, not a generated column: array_to_string and the fabric lookup are not immutable
	await run(`
		CREATE FUNCTION products_search_vector_refresh() RETURNS trigger AS $$
		BEGIN
			NEW.search_vector :=
				setweight(to_tsvector('english', coalesce(NEW.title, '')), 'A') ||
				setweight(to_tsvector('english',
					coalesce(array_to_string(NEW.tags, ' '), '') || ' ' ||
					coalesce((SELECT f.name || ' ' || f.composition || ' ' || f.color FROM fabrics f WHERE f.id = NEW.fabric_id), '')
				), 'B') ||
				setweight(to_tsvector('english', coalesce(NEW.short_description, '')), 'C');
			RETURN NEW;
		END
		$$ LANGUAGE plpgsql
	`);
	await run(`
		CREATE TRIGGER products_search_vector_trg
		BEFORE INSERT OR UPDATE OF title, tags, short_description, fabric_id ON products
		FOR EACH ROW EXECUTE FUNCTION products_search_vector_refresh()
	`);
	//? renaming a fabric re-indexes its products; "SET title = title" fires the trigger above
	await run(`
		CREATE FUNCTION fabrics_touch_products() RETURNS trigger AS $$
		BEGIN
			UPDATE products SET title = title WHERE fabric_id = NEW.id;
			RETURN NEW;
		END
		$$ LANGUAGE plpgsql
	`);
	await run(`
		CREATE TRIGGER fabrics_touch_products_trg
		AFTER UPDATE OF name, composition, color ON fabrics
		FOR EACH ROW EXECUTE FUNCTION fabrics_touch_products()
	`);
};

export const down: MigrationFn = async ({ context: qi }) => {
	const run = (sql: string) => qi.sequelize.query(sql);
	const tables = [
		"contact_messages",
		"newsletter_subscribers",
		"journal_posts",
		"bulk_order_inquiries",
		"mtm_requests",
		"measurement_profiles",
		"order_items",
		"orders",
		"addresses",
		"wishlist_items",
		"wishlists",
		"cart_items",
		"carts",
		"coupons",
		"reviews",
		"product_collections",
		"product_variants",
		"product_images",
		"products",
		"fabrics",
		"collections",
		"categories",
		"settings",
	];
	for (const table of tables) await qi.dropTable(table);
	await run("DROP SEQUENCE IF EXISTS order_number_seq");
	await run("DROP FUNCTION IF EXISTS products_search_vector_refresh()");
	await run("DROP FUNCTION IF EXISTS fabrics_touch_products()");
};
