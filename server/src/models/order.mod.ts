import sequelize from "@libs/db/connection";
import {
	DELIVERY_METHOD_KEYS,
	ORDER_STATUS_KEYS,
	PAYMENT_METHOD_KEYS,
	PAYMENT_STATUS_KEYS,
	type DeliveryMethod,
	type OrderStatus,
	type PaymentMethod,
	type PaymentStatus,
} from "@utils/shared/constants";
import { type CreationOptional, DataTypes, type InferAttributes, type InferCreationAttributes, Model } from "sequelize";
import { cents, oneOf, uuidFk, uuidPk } from "./attributes";

export class OrderModel extends Model<InferAttributes<OrderModel>, InferCreationAttributes<OrderModel>> {
	declare id: CreationOptional<string>;
	declare orderNumber: string;
	declare userId: string | null;
	declare guestToken: string | null;
	declare status: CreationOptional<OrderStatus>;
	declare subtotal: number;
	declare shipping: number;
	declare discount: CreationOptional<number>;
	declare tax: CreationOptional<number>;
	declare total: number;
	declare currency: CreationOptional<string>;
	declare paymentMethod: PaymentMethod;
	declare paymentStatus: CreationOptional<PaymentStatus>;
	declare deliveryMethod: DeliveryMethod;
	declare contactEmail: string;
	declare contactPhone: string | null;
	declare shippingAddressId: string;
	declare billingAddressId: string;
	declare couponId: string | null;
	declare couponCode: string | null;
	declare notes: string | null;
	declare placedAt: CreationOptional<Date>;
	declare createdAt: CreationOptional<Date>;
	declare updatedAt: CreationOptional<Date>;
}

OrderModel.init(
	{
		id: uuidPk,
		orderNumber: { type: DataTypes.STRING(24), allowNull: false, unique: true },
		userId: uuidFk(true),
		guestToken: { type: DataTypes.STRING(64), allowNull: true },
		status: oneOf(ORDER_STATUS_KEYS, "pending"),
		subtotal: cents(),
		shipping: cents(),
		discount: cents(false, 0),
		tax: cents(false, 0),
		total: cents(),
		currency: { type: DataTypes.STRING(3), allowNull: false, defaultValue: "USD" },
		paymentMethod: oneOf(PAYMENT_METHOD_KEYS),
		paymentStatus: oneOf(PAYMENT_STATUS_KEYS, "unpaid"),
		deliveryMethod: oneOf(DELIVERY_METHOD_KEYS),
		contactEmail: { type: DataTypes.STRING(160), allowNull: false },
		contactPhone: { type: DataTypes.STRING(30), allowNull: true },
		shippingAddressId: uuidFk(),
		billingAddressId: uuidFk(),
		couponId: uuidFk(true),
		couponCode: { type: DataTypes.STRING(40), allowNull: true },
		notes: { type: DataTypes.TEXT, allowNull: true },
		placedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
		createdAt: DataTypes.DATE,
		updatedAt: DataTypes.DATE,
	},
	{ sequelize, tableName: "orders", modelName: "Order" },
);
