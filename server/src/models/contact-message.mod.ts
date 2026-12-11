import sequelize from "@libs/db/connection";
import { CONTACT_STATUSES, type ContactStatus } from "@utils/shared/constants";
import { type CreationOptional, DataTypes, type InferAttributes, type InferCreationAttributes, Model } from "sequelize";
import { oneOf, uuidPk } from "./attributes";

export class ContactMessageModel extends Model<
	InferAttributes<ContactMessageModel>,
	InferCreationAttributes<ContactMessageModel>
> {
	declare id: CreationOptional<string>;
	declare name: string;
	declare email: string;
	declare subject: string | null;
	declare message: string;
	declare status: CreationOptional<ContactStatus>;
	declare createdAt: CreationOptional<Date>;
	declare updatedAt: CreationOptional<Date>;
}

ContactMessageModel.init(
	{
		id: uuidPk,
		name: { type: DataTypes.STRING(120), allowNull: false },
		email: { type: DataTypes.STRING(160), allowNull: false },
		subject: { type: DataTypes.STRING(160), allowNull: true },
		message: { type: DataTypes.TEXT, allowNull: false },
		status: oneOf(CONTACT_STATUSES, "new"),
		createdAt: DataTypes.DATE,
		updatedAt: DataTypes.DATE,
	},
	{ sequelize, tableName: "contact_messages", modelName: "ContactMessage" },
);
