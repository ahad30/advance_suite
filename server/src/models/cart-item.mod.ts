import sequelize from "@libs/db/connection";
import { type CreationOptional, DataTypes, type InferAttributes, type InferCreationAttributes, Model } from "sequelize";
import { cents, uuidFk, uuidPk } from "./attributes";

//? unitPrice is the price when the line was added, so the cart can warn when the live price has changed since
export class CartItemModel extends Model<InferAttributes<CartItemModel>, InferCreationAttributes<CartItemModel>> {
	declare id: CreationOptional<string>;
	declare cartId: string;
	declare variantId: string;
	declare quantity: number;
	declare unitPrice: number;
	declare createdAt: CreationOptional<Date>;
	declare updatedAt: CreationOptional<Date>;
}

CartItemModel.init(
	{
		id: uuidPk,
		cartId: uuidFk(),
		variantId: uuidFk(),
		quantity: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 1, max: 99 } },
		unitPrice: cents(),
		createdAt: DataTypes.DATE,
		updatedAt: DataTypes.DATE,
	},
	{ sequelize, tableName: "cart_items", modelName: "CartItem" },
);
