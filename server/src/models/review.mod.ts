import sequelize from "@libs/db/connection";
import { FIT_FEEDBACK_KEYS, type FitFeedback } from "@utils/shared/constants";
import { type CreationOptional, DataTypes, type InferAttributes, type InferCreationAttributes, Model } from "sequelize";
import { oneOf, uuidFk, uuidPk } from "./attributes";

export class ReviewModel extends Model<InferAttributes<ReviewModel>, InferCreationAttributes<ReviewModel>> {
	declare id: CreationOptional<string>;
	declare productId: string;
	declare userId: string | null;
	declare authorName: string;
	declare authorEmail: string | null;
	declare rating: number;
	declare title: string;
	declare body: string;
	declare fitFeedback: FitFeedback | null;
	declare isVerified: CreationOptional<boolean>;
	declare isApproved: CreationOptional<boolean>;
	declare createdAt: CreationOptional<Date>;
	declare updatedAt: CreationOptional<Date>;
}

ReviewModel.init(
	{
		id: uuidPk,
		productId: uuidFk(),
		userId: uuidFk(true),
		authorName: { type: DataTypes.STRING(80), allowNull: false },
		authorEmail: { type: DataTypes.STRING(160), allowNull: true },
		rating: { type: DataTypes.SMALLINT, allowNull: false, validate: { min: 1, max: 5 } },
		title: { type: DataTypes.STRING(120), allowNull: false },
		body: { type: DataTypes.TEXT, allowNull: false },
		fitFeedback: oneOf(FIT_FEEDBACK_KEYS, undefined, true),
		isVerified: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
		isApproved: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
		createdAt: DataTypes.DATE,
		updatedAt: DataTypes.DATE,
	},
	{ sequelize, tableName: "reviews", modelName: "Review" },
);
