import sequelize from "@libs/db/connection";
import { type CreationOptional, DataTypes, type InferAttributes, type InferCreationAttributes, Model } from "sequelize";
import { uuidPk } from "./attributes";

export class CollectionModel extends Model<InferAttributes<CollectionModel>, InferCreationAttributes<CollectionModel>> {
	declare id: CreationOptional<string>;
	declare name: string;
	declare slug: string;
	declare description: string | null;
	declare heroImage: string | null;
	declare isFeatured: CreationOptional<boolean>;
	declare sortOrder: CreationOptional<number>;
	declare createdAt: CreationOptional<Date>;
	declare updatedAt: CreationOptional<Date>;
	declare deletedAt: CreationOptional<Date | null>;
}

CollectionModel.init(
	{
		id: uuidPk,
		name: { type: DataTypes.STRING(120), allowNull: false },
		slug: { type: DataTypes.STRING(140), allowNull: false, unique: true },
		description: { type: DataTypes.TEXT, allowNull: true },
		heroImage: { type: DataTypes.STRING, allowNull: true },
		isFeatured: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
		sortOrder: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
		createdAt: DataTypes.DATE,
		updatedAt: DataTypes.DATE,
		deletedAt: DataTypes.DATE,
	},
	{ sequelize, tableName: "collections", modelName: "Collection", paranoid: true },
);
