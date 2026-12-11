import sequelize from "@libs/db/connection";
import { type CreationOptional, DataTypes, type InferAttributes, type InferCreationAttributes, Model } from "sequelize";
import { uuidPk } from "./attributes";

export class FabricModel extends Model<InferAttributes<FabricModel>, InferCreationAttributes<FabricModel>> {
	declare id: CreationOptional<string>;
	declare name: string;
	declare slug: string;
	declare mill: string;
	declare origin: string;
	declare composition: string;
	declare weightGsm: number;
	declare weave: string;
	declare season: string;
	declare color: string;
	declare colorHex: string;
	declare swatchImage: string | null;
	declare description: string | null;
	declare careNotes: string | null;
	declare createdAt: CreationOptional<Date>;
	declare updatedAt: CreationOptional<Date>;
	declare deletedAt: CreationOptional<Date | null>;
}

FabricModel.init(
	{
		id: uuidPk,
		name: { type: DataTypes.STRING(120), allowNull: false },
		slug: { type: DataTypes.STRING(140), allowNull: false, unique: true },
		mill: { type: DataTypes.STRING(120), allowNull: false },
		origin: { type: DataTypes.STRING(80), allowNull: false },
		composition: { type: DataTypes.STRING(160), allowNull: false },
		weightGsm: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 50, max: 800 } },
		weave: { type: DataTypes.STRING(60), allowNull: false },
		season: { type: DataTypes.STRING(40), allowNull: false },
		color: { type: DataTypes.STRING(60), allowNull: false },
		colorHex: { type: DataTypes.STRING(7), allowNull: false, validate: { is: /^#[0-9a-fA-F]{6}$/ } },
		swatchImage: { type: DataTypes.STRING, allowNull: true },
		description: { type: DataTypes.TEXT, allowNull: true },
		careNotes: { type: DataTypes.TEXT, allowNull: true },
		createdAt: DataTypes.DATE,
		updatedAt: DataTypes.DATE,
		deletedAt: DataTypes.DATE,
	},
	{ sequelize, tableName: "fabrics", modelName: "Fabric", paranoid: true },
);
