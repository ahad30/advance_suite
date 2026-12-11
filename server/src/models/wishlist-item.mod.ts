import sequelize from "@libs/db/connection";
import { type CreationOptional, DataTypes, type InferAttributes, type InferCreationAttributes, Model } from "sequelize";
import { uuidFk, uuidPk } from "./attributes";

export class WishlistItemModel extends Model<InferAttributes<WishlistItemModel>, InferCreationAttributes<WishlistItemModel>> {
	declare id: CreationOptional<string>;
	declare wishlistId: string;
	declare productId: string;
	declare createdAt: CreationOptional<Date>;
	declare updatedAt: CreationOptional<Date>;
}

WishlistItemModel.init(
	{
		id: uuidPk,
		wishlistId: uuidFk(),
		productId: uuidFk(),
		createdAt: DataTypes.DATE,
		updatedAt: DataTypes.DATE,
	},
	{ sequelize, tableName: "wishlist_items", modelName: "WishlistItem" },
);
