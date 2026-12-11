import sequelize from "@libs/db/connection";
import { type CreationOptional, DataTypes, type InferAttributes, type InferCreationAttributes, Model } from "sequelize";
import { uuidFk, uuidPk } from "./attributes";

export class WishlistModel extends Model<InferAttributes<WishlistModel>, InferCreationAttributes<WishlistModel>> {
	declare id: CreationOptional<string>;
	declare guestToken: string | null;
	declare userId: string | null;
	declare createdAt: CreationOptional<Date>;
	declare updatedAt: CreationOptional<Date>;
}

WishlistModel.init(
	{
		id: uuidPk,
		guestToken: { type: DataTypes.STRING(64), allowNull: true },
		userId: uuidFk(true),
		createdAt: DataTypes.DATE,
		updatedAt: DataTypes.DATE,
	},
	{ sequelize, tableName: "wishlists", modelName: "Wishlist" },
);
