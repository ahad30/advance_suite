import sequelize from "@libs/db/connection";
import { type CreationOptional, DataTypes, type InferAttributes, type InferCreationAttributes, Model } from "sequelize";
import { uuidPk } from "./attributes";

export class CategoryModel extends Model<InferAttributes<CategoryModel>, InferCreationAttributes<CategoryModel>> {
	declare id: CreationOptional<string>;
	declare name: string;
	declare slug: string;
	declare description: string | null;
	declare image: string | null;
	declare sortOrder: CreationOptional<number>;
	declare isActive: CreationOptional<boolean>;
	declare createdAt: CreationOptional<Date>;
	declare updatedAt: CreationOptional<Date>;
	declare deletedAt: CreationOptional<Date | null>;
}

CategoryModel.init(
	{
		id: uuidPk,
		name: { type: DataTypes.STRING(120), allowNull: false },
		slug: { type: DataTypes.STRING(140), allowNull: false, unique: true },
		description: { type: DataTypes.TEXT, allowNull: true },
		image: { type: DataTypes.STRING, allowNull: true },
		sortOrder: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
		isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
		createdAt: DataTypes.DATE,
		updatedAt: DataTypes.DATE,
		deletedAt: DataTypes.DATE,
	},
	{ sequelize, tableName: "categories", modelName: "Category", paranoid: true },
);
