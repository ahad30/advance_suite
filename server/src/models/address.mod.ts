import sequelize from "@libs/db/connection";
import { type CreationOptional, DataTypes, type InferAttributes, type InferCreationAttributes, Model } from "sequelize";
import { uuidFk, uuidPk } from "./attributes";

export class AddressModel extends Model<InferAttributes<AddressModel>, InferCreationAttributes<AddressModel>> {
	declare id: CreationOptional<string>;
	declare userId: string | null;
	declare fullName: string;
	declare line1: string;
	declare line2: string | null;
	declare city: string;
	declare region: string | null;
	declare postalCode: string;
	declare country: string;
	declare phone: string | null;
	declare createdAt: CreationOptional<Date>;
	declare updatedAt: CreationOptional<Date>;
}

AddressModel.init(
	{
		id: uuidPk,
		userId: uuidFk(true),
		fullName: { type: DataTypes.STRING(120), allowNull: false },
		line1: { type: DataTypes.STRING(200), allowNull: false },
		line2: { type: DataTypes.STRING(200), allowNull: true },
		city: { type: DataTypes.STRING(100), allowNull: false },
		region: { type: DataTypes.STRING(100), allowNull: true },
		postalCode: { type: DataTypes.STRING(20), allowNull: false },
		country: { type: DataTypes.STRING(2), allowNull: false, validate: { is: /^[A-Z]{2}$/ } },
		phone: { type: DataTypes.STRING(30), allowNull: true },
		createdAt: DataTypes.DATE,
		updatedAt: DataTypes.DATE,
	},
	{ sequelize, tableName: "addresses", modelName: "Address" },
);
