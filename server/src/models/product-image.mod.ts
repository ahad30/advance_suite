import sequelize from "@libs/db/connection";
import { IMAGE_TYPES, type ImageType } from "@utils/shared/constants";
import { type CreationOptional, DataTypes, type InferAttributes, type InferCreationAttributes, Model } from "sequelize";
import { oneOf, uuidFk, uuidPk } from "./attributes";

export class ProductImageModel extends Model<InferAttributes<ProductImageModel>, InferCreationAttributes<ProductImageModel>> {
	declare id: CreationOptional<string>;
	declare productId: string;
	declare url: string;
	declare alt: string;
	declare position: CreationOptional<number>;
	declare type: CreationOptional<ImageType>;
	declare width: number | null;
	declare height: number | null;
	declare blurDataUrl: string | null;
	declare createdAt: CreationOptional<Date>;
	declare updatedAt: CreationOptional<Date>;
	declare deletedAt: CreationOptional<Date | null>;
}

ProductImageModel.init(
	{
		id: uuidPk,
		productId: uuidFk(),
		url: { type: DataTypes.STRING, allowNull: false },
		alt: { type: DataTypes.STRING(200), allowNull: false },
		position: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
		type: oneOf(IMAGE_TYPES, "front"),
		width: { type: DataTypes.INTEGER, allowNull: true },
		height: { type: DataTypes.INTEGER, allowNull: true },
		blurDataUrl: { type: DataTypes.TEXT, allowNull: true },
		createdAt: DataTypes.DATE,
		updatedAt: DataTypes.DATE,
		deletedAt: DataTypes.DATE,
	},
	{ sequelize, tableName: "product_images", modelName: "ProductImage", paranoid: true },
);
