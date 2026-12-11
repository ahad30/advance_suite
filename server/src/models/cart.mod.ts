import sequelize from "@libs/db/connection";
import { CART_STATUSES, type CartStatus } from "@utils/shared/constants";
import { type CreationOptional, DataTypes, type InferAttributes, type InferCreationAttributes, Model } from "sequelize";
import { oneOf, uuidFk, uuidPk } from "./attributes";

//* A guest cart is keyed by guestToken; Phase 2 sets userId on login and merges the guest cart into it (status "merged")
export class CartModel extends Model<InferAttributes<CartModel>, InferCreationAttributes<CartModel>> {
	declare id: CreationOptional<string>;
	declare guestToken: string | null;
	declare userId: string | null;
	declare couponId: string | null;
	declare status: CreationOptional<CartStatus>;
	declare createdAt: CreationOptional<Date>;
	declare updatedAt: CreationOptional<Date>;
}

CartModel.init(
	{
		id: uuidPk,
		guestToken: { type: DataTypes.STRING(64), allowNull: true },
		userId: uuidFk(true),
		couponId: uuidFk(true),
		status: oneOf(CART_STATUSES, "active"),
		createdAt: DataTypes.DATE,
		updatedAt: DataTypes.DATE,
	},
	{ sequelize, tableName: "carts", modelName: "Cart" },
);
