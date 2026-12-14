import type { MigrationFn } from "@libs/db/migrator";

//! Frozen once it has run anywhere: both texts are copied here, not imported from the seed.
const OLD = [
	"Free shipping on orders over $300",
	"Complimentary alterations on every jacket",
	"Made-to-measure appointments now open",
];
const NEW = [
	"Wholesale and private-label quotes, by size and quantity",
	"Explore the fabric library: composition, weight and season for every cloth",
	"Independent demonstration prototype: all products and prices are fictional",
];

//? only replaces the seeded default; announcements an owner has edited are left alone
const swap = (from: string[], to: string[]) =>
	`UPDATE settings SET value = '${JSON.stringify(to).replace(/'/g, "''")}'::jsonb, updated_at = now()
	 WHERE key = 'announcements' AND value = '${JSON.stringify(from).replace(/'/g, "''")}'::jsonb`;

export const up: MigrationFn = async ({ context: qi }) => {
	await qi.sequelize.query(swap(OLD, NEW));
};

export const down: MigrationFn = async ({ context: qi }) => {
	await qi.sequelize.query(swap(NEW, OLD));
};
