import sequelize from "@libs/db/connection";
import { MTM_STATUSES, type MtmStatus } from "@utils/shared/constants";
import { type CreationOptional, DataTypes, type InferAttributes, type InferCreationAttributes, Model } from "sequelize";
import { cents, oneOf, uuidFk, uuidPk } from "./attributes";

/** Configurator style choices: lapel, buttons, vents, pockets and any later options. */
export type MtmStyle = Record<string, string>;

export class MtmRequestModel extends Model<InferAttributes<MtmRequestModel>, InferCreationAttributes<MtmRequestModel>> {
	declare id: CreationOptional<string>;
	declare reference: string;
	declare fabricId: string;
	declare measurementProfileId: string;
	declare style: MtmStyle;
	declare lining: string;
	declare monogram: string | null;
	declare estimatedPrice: number;
	declare preferredFittingDate: string | null;
	declare contactName: string;
	declare contactEmail: string;
	declare contactPhone: string | null;
	declare notes: string | null;
	declare status: CreationOptional<MtmStatus>;
	declare createdAt: CreationOptional<Date>;
	declare updatedAt: CreationOptional<Date>;
}

MtmRequestModel.init(
	{
		id: uuidPk,
		reference: { type: DataTypes.STRING(24), allowNull: false, unique: true },
		fabricId: uuidFk(),
		measurementProfileId: uuidFk(),
		style: { type: DataTypes.JSONB, allowNull: false },
		lining: { type: DataTypes.STRING(60), allowNull: false },
		monogram: { type: DataTypes.STRING(4), allowNull: true },
		estimatedPrice: cents(),
		preferredFittingDate: { type: DataTypes.DATEONLY, allowNull: true },
		contactName: { type: DataTypes.STRING(120), allowNull: false },
		contactEmail: { type: DataTypes.STRING(160), allowNull: false },
		contactPhone: { type: DataTypes.STRING(30), allowNull: true },
		notes: { type: DataTypes.TEXT, allowNull: true },
		status: oneOf(MTM_STATUSES, "new"),
		createdAt: DataTypes.DATE,
		updatedAt: DataTypes.DATE,
	},
	{ sequelize, tableName: "mtm_requests", modelName: "MtmRequest" },
);
