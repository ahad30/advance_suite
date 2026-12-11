import sequelize from "@libs/db/connection";
import { SIZES } from "@utils/shared/constants";
import { type CreationOptional, DataTypes, type InferAttributes, type InferCreationAttributes, Model } from "sequelize";
import { cents, oneOf, uuidFk, uuidPk } from "./attributes";

//* Stock lives here, per size and colour; the product row never holds a stock number
export class ProductVariantModel extends Model<
	InferAttributes<ProductVariantModel>,
	InferCreationAttributes<ProductVariantModel>
> {
	declare id: CreationOptional<string>;
	declare productId: string;
	declare sku: string;
	declare size: string;
	declare color: string;
	declare colorHex: string;
	declare stock: CreationOptional<number>;
	declare priceOverride: number | null;
	declare createdAt: CreationOptional<Date>;
	declare updatedAt: CreationOptional<Date>;
	declare deletedAt: CreationOptional<Date | null>;
}

ProductVariantModel.init(
	{
		id: uuidPk,
		productId: uuidFk(),
		sku: { type: DataTypes.STRING(64), allowNull: false, unique: true },
		size: oneOf(SIZES),
		color: { type: DataTypes.STRING(60), allowNull: false },
		colorHex: { type: DataTypes.STRING(7), allowNull: false, validate: { is: /^#[0-9a-fA-F]{6}$/ } },
		stock: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0, validate: { min: 0 } },
		priceOverride: cents(true),
		createdAt: DataTypes.DATE,
		updatedAt: DataTypes.DATE,
		deletedAt: DataTypes.DATE,
	},
	{ sequelize, tableName: "product_variants", modelName: "ProductVariant", paranoid: true },
);
