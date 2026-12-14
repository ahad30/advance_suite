import sequelize from "@libs/db/connection";
import {
	ACTOR_ROLES,
	ATTACHMENT_MIME_TYPES,
	INQUIRY_EVENT_TYPES,
	type ActorRole,
	type AttachmentMimeType,
	type InquiryEventType,
} from "@utils/shared/constants";
import {
	type CreationOptional,
	DataTypes,
	type ForeignKey,
	type InferAttributes,
	type InferCreationAttributes,
	Model,
} from "sequelize";
import { oneOf, uuidFk, uuidPk } from "./attributes";

//* The W1b quote-builder tables (migration 0003): one inquiry has many lines, samples, attachments and events

export type SizeBreakdown = Record<string, number>;

export class InquiryLineModel extends Model<InferAttributes<InquiryLineModel>, InferCreationAttributes<InquiryLineModel>> {
	declare id: CreationOptional<string>;
	declare inquiryId: ForeignKey<string>;
	declare position: number;
	declare categorySlug: string;
	declare productId: string | null;
	declare productName: string | null;
	declare fabricId: string | null;
	declare fabricName: string | null;
	declare colour: string | null;
	declare style: string | null;
	declare sizeBreakdown: SizeBreakdown;
	declare quantity: number;
	declare customisation: Record<string, unknown> | null;
	declare notes: string | null;
	declare createdAt: CreationOptional<Date>;
	declare updatedAt: CreationOptional<Date>;
}

InquiryLineModel.init(
	{
		id: uuidPk,
		inquiryId: uuidFk(),
		position: { type: DataTypes.INTEGER, allowNull: false },
		categorySlug: { type: DataTypes.STRING(140), allowNull: false },
		productId: uuidFk(true),
		productName: { type: DataTypes.STRING(200), allowNull: true },
		fabricId: uuidFk(true),
		fabricName: { type: DataTypes.STRING(120), allowNull: true },
		colour: { type: DataTypes.STRING(60), allowNull: true },
		style: { type: DataTypes.STRING(160), allowNull: true },
		sizeBreakdown: { type: DataTypes.JSONB, allowNull: false },
		quantity: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 1 } },
		customisation: { type: DataTypes.JSONB, allowNull: true },
		notes: { type: DataTypes.TEXT, allowNull: true },
		createdAt: DataTypes.DATE,
		updatedAt: DataTypes.DATE,
	},
	{ sequelize, tableName: "inquiry_lines", modelName: "InquiryLine" },
);

export class InquirySampleModel extends Model<InferAttributes<InquirySampleModel>, InferCreationAttributes<InquirySampleModel>> {
	declare id: CreationOptional<string>;
	declare inquiryId: ForeignKey<string>;
	declare fabricId: string | null;
	declare fabricName: string;
	declare createdAt: CreationOptional<Date>;
	declare updatedAt: CreationOptional<Date>;
}

InquirySampleModel.init(
	{
		id: uuidPk,
		inquiryId: uuidFk(),
		fabricId: uuidFk(true),
		fabricName: { type: DataTypes.STRING(120), allowNull: false },
		createdAt: DataTypes.DATE,
		updatedAt: DataTypes.DATE,
	},
	{ sequelize, tableName: "inquiry_samples", modelName: "InquirySample" },
);

export class InquiryAttachmentModel extends Model<
	InferAttributes<InquiryAttachmentModel>,
	InferCreationAttributes<InquiryAttachmentModel>
> {
	declare id: CreationOptional<string>;
	declare inquiryId: string | null;
	declare guestToken: string;
	declare originalName: string;
	declare storedName: string;
	declare mimeType: AttachmentMimeType;
	declare sizeBytes: number;
	declare sha256: string;
	declare createdAt: CreationOptional<Date>;
	declare updatedAt: CreationOptional<Date>;
}

InquiryAttachmentModel.init(
	{
		id: uuidPk,
		inquiryId: uuidFk(true),
		guestToken: { type: DataTypes.STRING(64), allowNull: false },
		originalName: { type: DataTypes.STRING(255), allowNull: false },
		storedName: { type: DataTypes.STRING(80), allowNull: false, unique: true },
		mimeType: oneOf(ATTACHMENT_MIME_TYPES),
		sizeBytes: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 1 } },
		sha256: { type: DataTypes.CHAR(64), allowNull: false },
		createdAt: DataTypes.DATE,
		updatedAt: DataTypes.DATE,
	},
	{ sequelize, tableName: "inquiry_attachments", modelName: "InquiryAttachment" },
);

export class InquiryDraftModel extends Model<InferAttributes<InquiryDraftModel>, InferCreationAttributes<InquiryDraftModel>> {
	declare id: CreationOptional<string>;
	declare guestToken: string;
	declare payload: Record<string, unknown>;
	declare expiresAt: Date;
	declare createdAt: CreationOptional<Date>;
	declare updatedAt: CreationOptional<Date>;
}

InquiryDraftModel.init(
	{
		id: uuidPk,
		guestToken: { type: DataTypes.STRING(64), allowNull: false, unique: true },
		payload: { type: DataTypes.JSONB, allowNull: false },
		expiresAt: { type: DataTypes.DATE, allowNull: false },
		createdAt: DataTypes.DATE,
		updatedAt: DataTypes.DATE,
	},
	{ sequelize, tableName: "inquiry_drafts", modelName: "InquiryDraft" },
);

export class InquiryEventModel extends Model<InferAttributes<InquiryEventModel>, InferCreationAttributes<InquiryEventModel>> {
	declare id: CreationOptional<string>;
	declare inquiryId: ForeignKey<string>;
	declare type: InquiryEventType;
	declare fromStatus: string | null;
	declare toStatus: string | null;
	declare actorRole: ActorRole;
	declare note: string | null;
	declare createdAt: CreationOptional<Date>;
	declare updatedAt: CreationOptional<Date>;
}

InquiryEventModel.init(
	{
		id: uuidPk,
		inquiryId: uuidFk(),
		type: oneOf(INQUIRY_EVENT_TYPES),
		fromStatus: { type: DataTypes.STRING(32), allowNull: true },
		toStatus: { type: DataTypes.STRING(32), allowNull: true },
		actorRole: oneOf(ACTOR_ROLES),
		note: { type: DataTypes.TEXT, allowNull: true },
		createdAt: DataTypes.DATE,
		updatedAt: DataTypes.DATE,
	},
	{ sequelize, tableName: "inquiry_events", modelName: "InquiryEvent" },
);
