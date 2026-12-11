import sequelize from "@libs/db/connection";
import { BUSINESS_TYPE_KEYS, INQUIRY_STATUSES, type BusinessType, type InquiryStatus } from "@utils/shared/constants";
import { type CreationOptional, DataTypes, type InferAttributes, type InferCreationAttributes, Model } from "sequelize";
import { oneOf, uuidPk } from "./attributes";

export interface BulkOrderLine {
	productId: string | null;
	description: string;
	quantity: number;
}

export class BulkOrderInquiryModel extends Model<
	InferAttributes<BulkOrderInquiryModel>,
	InferCreationAttributes<BulkOrderInquiryModel>
> {
	declare id: CreationOptional<string>;
	declare reference: string;
	declare company: string;
	declare contactName: string;
	declare email: string;
	declare phone: string | null;
	declare businessType: BusinessType;
	declare quantity: number;
	declare products: BulkOrderLine[];
	declare deadline: string | null;
	declare privateLabel: CreationOptional<boolean>;
	declare customPackaging: CreationOptional<boolean>;
	declare samplesFirst: CreationOptional<boolean>;
	declare notes: string | null;
	declare status: CreationOptional<InquiryStatus>;
	declare createdAt: CreationOptional<Date>;
	declare updatedAt: CreationOptional<Date>;
}

BulkOrderInquiryModel.init(
	{
		id: uuidPk,
		reference: { type: DataTypes.STRING(24), allowNull: false, unique: true },
		company: { type: DataTypes.STRING(160), allowNull: false },
		contactName: { type: DataTypes.STRING(120), allowNull: false },
		email: { type: DataTypes.STRING(160), allowNull: false },
		phone: { type: DataTypes.STRING(30), allowNull: true },
		businessType: oneOf(BUSINESS_TYPE_KEYS),
		quantity: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 1 } },
		products: { type: DataTypes.JSONB, allowNull: false },
		deadline: { type: DataTypes.DATEONLY, allowNull: true },
		privateLabel: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
		customPackaging: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
		samplesFirst: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
		notes: { type: DataTypes.TEXT, allowNull: true },
		status: oneOf(INQUIRY_STATUSES, "new"),
		createdAt: DataTypes.DATE,
		updatedAt: DataTypes.DATE,
	},
	{ sequelize, tableName: "bulk_order_inquiries", modelName: "BulkOrderInquiry" },
);
