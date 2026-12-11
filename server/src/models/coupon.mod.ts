import sequelize from "@libs/db/connection";
import { COUPON_TYPES, type CouponType } from "@utils/shared/constants";
import { type CreationOptional, DataTypes, type InferAttributes, type InferCreationAttributes, Model } from "sequelize";
import { cents, oneOf, uuidPk } from "./attributes";

//* `value` is a whole percent for type "percent" (10 = 10%) and cents for type "fixed"
export class CouponModel extends Model<InferAttributes<CouponModel>, InferCreationAttributes<CouponModel>> {
	declare id: CreationOptional<string>;
	declare code: string;
	declare type: CouponType;
	declare value: number;
	declare minSubtotal: CreationOptional<number>;
	declare startsAt: Date | null;
	declare endsAt: Date | null;
	declare usageLimit: number | null;
	declare usedCount: CreationOptional<number>;
	declare isActive: CreationOptional<boolean>;
	declare createdAt: CreationOptional<Date>;
	declare updatedAt: CreationOptional<Date>;
}

CouponModel.init(
	{
		id: uuidPk,
		code: {
			type: DataTypes.STRING(40),
			allowNull: false,
			unique: true,
			set(this: CouponModel, value: string) {
				this.setDataValue("code", value.trim().toUpperCase());
			},
		},
		type: oneOf(COUPON_TYPES),
		value: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 1 } },
		minSubtotal: cents(false, 0),
		startsAt: { type: DataTypes.DATE, allowNull: true },
		endsAt: { type: DataTypes.DATE, allowNull: true },
		usageLimit: { type: DataTypes.INTEGER, allowNull: true, validate: { min: 1 } },
		usedCount: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0, validate: { min: 0 } },
		isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
		createdAt: DataTypes.DATE,
		updatedAt: DataTypes.DATE,
	},
	{ sequelize, tableName: "coupons", modelName: "Coupon" },
);
