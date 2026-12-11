import sequelize from "@libs/db/connection";
import { type CreationOptional, DataTypes, type InferAttributes, type InferCreationAttributes, Model } from "sequelize";

export class ProductCollectionModel extends Model<
	InferAttributes<ProductCollectionModel>,
	InferCreationAttributes<ProductCollectionModel>
> {
	declare productId: string;
	declare collectionId: string;
	declare position: CreationOptional<number>;
	declare createdAt: CreationOptional<Date>;
	declare updatedAt: CreationOptional<Date>;
}

ProductCollectionModel.init(
	{
		productId: { type: DataTypes.UUID, primaryKey: true },
		collectionId: { type: DataTypes.UUID, primaryKey: true },
		position: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
		createdAt: DataTypes.DATE,
		updatedAt: DataTypes.DATE,
	},
	{ sequelize, tableName: "product_collections", modelName: "ProductCollection" },
);
