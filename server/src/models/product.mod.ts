import sequelize from "@libs/db/connection";
import { FIT_KEYS, PRODUCT_STATUSES, type Fit, type ProductStatus } from "@utils/shared/constants";
import { type CreationOptional, DataTypes, type InferAttributes, type InferCreationAttributes, Model } from "sequelize";
import { cents, oneOf, stringArray, uuidFk, uuidPk } from "./attributes";

//? search_vector exists only in the database: a trigger fills it and queries reference it by name, so it is never loaded into rows
export class ProductModel extends Model<InferAttributes<ProductModel>, InferCreationAttributes<ProductModel>> {
	declare id: CreationOptional<string>;
	declare title: string;
	declare slug: string;
	declare shortDescription: string;
	declare description: string;
	declare categoryId: string;
	declare fabricId: string | null;
	declare basePrice: number;
	declare compareAtPrice: number | null;
	declare currency: CreationOptional<string>;
	declare fit: Fit;
	declare lapelStyle: string | null;
	declare closure: string | null;
	declare lining: string | null;
	declare origin: string | null;
	declare tags: CreationOptional<string[]>;
	declare isFeatured: CreationOptional<boolean>;
	declare isNew: CreationOptional<boolean>;
	declare status: CreationOptional<ProductStatus>;
	declare popularity: CreationOptional<number>;
	declare ratingAvg: CreationOptional<number>;
	declare ratingCount: CreationOptional<number>;
	declare seoTitle: string | null;
	declare seoDescription: string | null;
	declare createdAt: CreationOptional<Date>;
	declare updatedAt: CreationOptional<Date>;
	declare deletedAt: CreationOptional<Date | null>;
}

ProductModel.init(
	{
		id: uuidPk,
		title: { type: DataTypes.STRING(160), allowNull: false },
		slug: { type: DataTypes.STRING(180), allowNull: false, unique: true },
		shortDescription: { type: DataTypes.STRING(300), allowNull: false },
		description: { type: DataTypes.TEXT, allowNull: false },
		categoryId: uuidFk(),
		fabricId: uuidFk(true),
		basePrice: cents(),
		compareAtPrice: cents(true),
		currency: { type: DataTypes.STRING(3), allowNull: false, defaultValue: "USD" },
		fit: oneOf(FIT_KEYS, "regular"),
		lapelStyle: { type: DataTypes.STRING(60), allowNull: true },
		closure: { type: DataTypes.STRING(60), allowNull: true },
		lining: { type: DataTypes.STRING(60), allowNull: true },
		origin: { type: DataTypes.STRING(80), allowNull: true },
		tags: stringArray(),
		isFeatured: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
		isNew: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
		status: oneOf(PRODUCT_STATUSES, "draft"),
		popularity: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
		ratingAvg: {
			type: DataTypes.DECIMAL(3, 2),
			allowNull: false,
			defaultValue: 0,
			//? pg returns DECIMAL as a string
			get(this: ProductModel) {
				return Number(this.getDataValue("ratingAvg"));
			},
		},
		ratingCount: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
		seoTitle: { type: DataTypes.STRING(70), allowNull: true },
		seoDescription: { type: DataTypes.STRING(160), allowNull: true },
		createdAt: DataTypes.DATE,
		updatedAt: DataTypes.DATE,
		deletedAt: DataTypes.DATE,
	},
	{ sequelize, tableName: "products", modelName: "Product", paranoid: true },
);
