import sequelize from "@libs/db/connection";
import { type CreationOptional, DataTypes, type InferAttributes, type InferCreationAttributes, Model } from "sequelize";

//* Shop-wide values the admin dashboard will edit in Phase 3; base.seed writes the defaults
export const SETTING_KEYS = [
	"free_shipping_threshold",
	"shipping_rates",
	"tax_rate_percent",
	"announcements",
	"bulk_tiers",
	"mtm_pricing",
	"wholesale_rules",
	"studio_pricing",
] as const;
export type SettingKey = (typeof SETTING_KEYS)[number];

export class SettingModel extends Model<InferAttributes<SettingModel>, InferCreationAttributes<SettingModel>> {
	declare key: SettingKey;
	declare value: unknown;
	declare createdAt: CreationOptional<Date>;
	declare updatedAt: CreationOptional<Date>;
}

SettingModel.init(
	{
		key: { type: DataTypes.STRING(64), primaryKey: true, validate: { isIn: [SETTING_KEYS as unknown as string[]] } },
		value: { type: DataTypes.JSONB, allowNull: false },
		createdAt: DataTypes.DATE,
		updatedAt: DataTypes.DATE,
	},
	{ sequelize, tableName: "settings", modelName: "Setting" },
);
