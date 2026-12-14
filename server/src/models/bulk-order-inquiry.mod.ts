import sequelize from "@libs/db/connection";
import {
	BUSINESS_TYPE_KEYS,
	INQUIRY_REQUEST_TYPES,
	INQUIRY_STATUSES,
	type BusinessType,
	type InquiryRequestType,
	type InquiryStatus,
} from "@utils/shared/constants";
import { type CreationOptional, DataTypes, type InferAttributes, type InferCreationAttributes, Model } from "sequelize";
import { oneOf, uuidPk } from "./attributes";

/** The pre-W1b line format; new inquiries keep their lines in `inquiry_lines` and leave this null. */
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
	declare requestType: CreationOptional<InquiryRequestType>;
	declare company: string;
	declare contactName: string;
	declare email: string;
	declare phone: string | null;
	declare businessType: BusinessType;
	declare country: string | null;
	declare city: string | null;
	declare website: string | null;
	declare currency: CreationOptional<string>;
	declare quantity: number;
	declare products: BulkOrderLine[] | null;
	declare deadline: string | null;
	declare privateLabel: CreationOptional<boolean>;
	declare customPackaging: CreationOptional<boolean>;
	declare samplesFirst: CreationOptional<boolean>;
	declare notes: string | null;
	declare status: CreationOptional<InquiryStatus>;
	declare utmSource: string | null;
	declare utmMedium: string | null;
	declare utmCampaign: string | null;
	declare landingPath: string | null;
	declare nextFollowUpAt: string | null;
	declare guestToken: string | null;
	declare idempotencyKey: string | null;
	declare isDemo: CreationOptional<boolean>;
	declare createdAt: CreationOptional<Date>;
	declare updatedAt: CreationOptional<Date>;
}

const optional = (length: number) => ({ type: DataTypes.STRING(length), allowNull: true });

BulkOrderInquiryModel.init(
	{
		id: uuidPk,
		reference: { type: DataTypes.STRING(24), allowNull: false, unique: true },
		requestType: oneOf(INQUIRY_REQUEST_TYPES, "quote"),
		company: { type: DataTypes.STRING(160), allowNull: false },
		contactName: { type: DataTypes.STRING(120), allowNull: false },
		email: { type: DataTypes.STRING(160), allowNull: false },
		phone: optional(30),
		businessType: oneOf(BUSINESS_TYPE_KEYS),
		country: optional(80),
		city: optional(120),
		website: optional(200),
		currency: { type: DataTypes.STRING(3), allowNull: false, defaultValue: "USD" },
		quantity: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 0 } },
		products: { type: DataTypes.JSONB, allowNull: true },
		deadline: { type: DataTypes.DATEONLY, allowNull: true },
		privateLabel: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
		customPackaging: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
		samplesFirst: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
		notes: { type: DataTypes.TEXT, allowNull: true },
		status: oneOf(INQUIRY_STATUSES, "new"),
		utmSource: optional(120),
		utmMedium: optional(120),
		utmCampaign: optional(120),
		landingPath: optional(255),
		nextFollowUpAt: { type: DataTypes.DATEONLY, allowNull: true },
		guestToken: optional(64),
		idempotencyKey: { type: DataTypes.UUID, allowNull: true, unique: true },
		isDemo: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
		createdAt: DataTypes.DATE,
		updatedAt: DataTypes.DATE,
	},
	{ sequelize, tableName: "bulk_order_inquiries", modelName: "BulkOrderInquiry" },
);
