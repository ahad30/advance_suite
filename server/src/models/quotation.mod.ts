import sequelize from "@libs/db/connection";
import { QUOTATION_STATUSES, type QuotationStatus } from "@utils/shared/constants";
import {
	type CreationOptional,
	DataTypes,
	type ForeignKey,
	type InferAttributes,
	type InferCreationAttributes,
	Model,
} from "sequelize";
import { cents, oneOf, uuidFk, uuidPk } from "./attributes";

//* W2 (migration 0004): one inquiry has numbered quotation revisions; totals are computed on the server in cents

export class QuotationModel extends Model<InferAttributes<QuotationModel>, InferCreationAttributes<QuotationModel>> {
	declare id: CreationOptional<string>;
	declare inquiryId: ForeignKey<string>;
	declare revision: number;
	declare status: CreationOptional<QuotationStatus>;
	declare currency: string;
	declare validUntil: string;
	declare discountBps: number;
	declare subtotal: number;
	declare discount: number;
	declare shipping: number;
	declare total: number;
	declare notes: string | null;
	declare sentAt: Date | null;
	declare createdAt: CreationOptional<Date>;
	declare updatedAt: CreationOptional<Date>;
}

QuotationModel.init(
	{
		id: uuidPk,
		inquiryId: uuidFk(),
		revision: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 1 } },
		status: oneOf(QUOTATION_STATUSES, "draft"),
		currency: { type: DataTypes.STRING(3), allowNull: false },
		validUntil: { type: DataTypes.DATEONLY, allowNull: false },
		discountBps: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0, validate: { min: 0, max: 10000 } },
		subtotal: cents(false, 0),
		discount: cents(false, 0),
		shipping: cents(false, 0),
		total: cents(false, 0),
		notes: { type: DataTypes.TEXT, allowNull: true },
		sentAt: { type: DataTypes.DATE, allowNull: true },
		createdAt: DataTypes.DATE,
		updatedAt: DataTypes.DATE,
	},
	{ sequelize, tableName: "quotations", modelName: "Quotation" },
);

export class QuotationLineModel extends Model<InferAttributes<QuotationLineModel>, InferCreationAttributes<QuotationLineModel>> {
	declare id: CreationOptional<string>;
	declare quotationId: ForeignKey<string>;
	declare position: number;
	declare description: string;
	declare quantity: number;
	declare unitPrice: number;
	declare lineTotal: number;
	declare createdAt: CreationOptional<Date>;
	declare updatedAt: CreationOptional<Date>;
}

QuotationLineModel.init(
	{
		id: uuidPk,
		quotationId: uuidFk(),
		position: { type: DataTypes.INTEGER, allowNull: false },
		description: { type: DataTypes.STRING(300), allowNull: false },
		quantity: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 1 } },
		unitPrice: cents(false, 0),
		lineTotal: cents(false, 0),
		createdAt: DataTypes.DATE,
		updatedAt: DataTypes.DATE,
	},
	{ sequelize, tableName: "quotation_lines", modelName: "QuotationLine" },
);
