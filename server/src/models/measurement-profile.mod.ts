import sequelize from "@libs/db/connection";
import { FIT_KEYS, MEASUREMENT_UNIT_KEYS, type Fit, type MeasurementUnit } from "@utils/shared/constants";
import { type CreationOptional, DataTypes, type InferAttributes, type InferCreationAttributes, Model } from "sequelize";
import { oneOf, uuidFk, uuidPk } from "./attributes";

/** Body measurements keyed by name ("chest", "waist", "sleeve"…), in the profile's unit. */
export type Measurements = Record<string, number>;

export class MeasurementProfileModel extends Model<
	InferAttributes<MeasurementProfileModel>,
	InferCreationAttributes<MeasurementProfileModel>
> {
	declare id: CreationOptional<string>;
	declare userId: string | null;
	declare guestToken: string | null;
	declare name: string;
	declare unit: MeasurementUnit;
	declare measurements: Measurements;
	declare heightCm: number | null;
	declare weightKg: number | null;
	declare fitPreference: Fit | null;
	declare createdAt: CreationOptional<Date>;
	declare updatedAt: CreationOptional<Date>;
}

MeasurementProfileModel.init(
	{
		id: uuidPk,
		userId: uuidFk(true),
		guestToken: { type: DataTypes.STRING(64), allowNull: true },
		name: { type: DataTypes.STRING(80), allowNull: false },
		unit: oneOf(MEASUREMENT_UNIT_KEYS, "cm"),
		measurements: { type: DataTypes.JSONB, allowNull: false },
		heightCm: { type: DataTypes.INTEGER, allowNull: true },
		weightKg: { type: DataTypes.INTEGER, allowNull: true },
		fitPreference: oneOf(FIT_KEYS, undefined, true),
		createdAt: DataTypes.DATE,
		updatedAt: DataTypes.DATE,
	},
	{ sequelize, tableName: "measurement_profiles", modelName: "MeasurementProfile" },
);
