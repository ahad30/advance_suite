import sequelize from "@libs/db/connection";
import { type CreationOptional, DataTypes, type InferAttributes, type InferCreationAttributes, Model } from "sequelize";
import { stringArray, uuidPk } from "./attributes";

//? body is Markdown; the client renders it, so no stored HTML ever reaches the page unsanitised
export class JournalPostModel extends Model<InferAttributes<JournalPostModel>, InferCreationAttributes<JournalPostModel>> {
	declare id: CreationOptional<string>;
	declare title: string;
	declare slug: string;
	declare excerpt: string;
	declare coverImage: string | null;
	declare body: string;
	declare tags: CreationOptional<string[]>;
	declare author: string;
	declare readingMinutes: number;
	declare publishedAt: Date | null;
	declare createdAt: CreationOptional<Date>;
	declare updatedAt: CreationOptional<Date>;
	declare deletedAt: CreationOptional<Date | null>;
}

JournalPostModel.init(
	{
		id: uuidPk,
		title: { type: DataTypes.STRING(200), allowNull: false },
		slug: { type: DataTypes.STRING(220), allowNull: false, unique: true },
		excerpt: { type: DataTypes.STRING(400), allowNull: false },
		coverImage: { type: DataTypes.STRING, allowNull: true },
		body: { type: DataTypes.TEXT, allowNull: false },
		tags: stringArray(),
		author: { type: DataTypes.STRING(120), allowNull: false },
		readingMinutes: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 1 } },
		publishedAt: { type: DataTypes.DATE, allowNull: true },
		createdAt: DataTypes.DATE,
		updatedAt: DataTypes.DATE,
		deletedAt: DataTypes.DATE,
	},
	{ sequelize, tableName: "journal_posts", modelName: "JournalPost", paranoid: true },
);
