import sequelize from "@libs/db/connection";
import { type CreationOptional, DataTypes, type InferAttributes, type InferCreationAttributes, Model } from "sequelize";
import { cents, uuidFk, uuidPk } from "./attributes";

//* A snapshot: title, sku, size, colour, image and price are copied at checkout so later catalogue edits never change a past order
export class OrderItemModel extends Model<InferAttributes<OrderItemModel>, InferCreationAttributes<OrderItemModel>> {
	declare id: CreationOptional<string>;
	declare orderId: string;
	declare variantId: string | null;
	declare productId: string | null;
	declare title: string;
	declare sku: string;
	declare size: string;
	declare color: string;
	declare image: string | null;
	declare unitPrice: number;
	declare quantity: number;
	declare lineTotal: number;
	declare createdAt: CreationOptional<Date>;
	declare updatedAt: CreationOptional<Date>;
}

OrderItemModel.init(
	{
		id: uuidPk,
		orderId: uuidFk(),
		variantId: uuidFk(true),
		productId: uuidFk(true),
		title: { type: DataTypes.STRING(160), allowNull: false },
		sku: { type: DataTypes.STRING(64), allowNull: false },
		size: { type: DataTypes.STRING(16), allowNull: false },
		color: { type: DataTypes.STRING(60), allowNull: false },
		image: { type: DataTypes.STRING, allowNull: true },
		unitPrice: cents(),
		quantity: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 1 } },
		lineTotal: cents(),
		createdAt: DataTypes.DATE,
		updatedAt: DataTypes.DATE,
	},
	{ sequelize, tableName: "order_items", modelName: "OrderItem" },
);
