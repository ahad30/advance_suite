import sequelize from "@libs/db/connection";
import { type CreationOptional, DataTypes, type InferAttributes, type InferCreationAttributes, Model } from "sequelize";
import { uuidPk } from "./attributes";

export class NewsletterSubscriberModel extends Model<
	InferAttributes<NewsletterSubscriberModel>,
	InferCreationAttributes<NewsletterSubscriberModel>
> {
	declare id: CreationOptional<string>;
	declare email: string;
	declare source: string | null;
	declare confirmedAt: Date | null;
	declare unsubscribedAt: Date | null;
	declare createdAt: CreationOptional<Date>;
	declare updatedAt: CreationOptional<Date>;
}

NewsletterSubscriberModel.init(
	{
		id: uuidPk,
		email: {
			type: DataTypes.STRING(160),
			allowNull: false,
			set(this: NewsletterSubscriberModel, value: string) {
				this.setDataValue("email", value.trim().toLowerCase());
			},
		},
		source: { type: DataTypes.STRING(40), allowNull: true },
		confirmedAt: { type: DataTypes.DATE, allowNull: true },
		unsubscribedAt: { type: DataTypes.DATE, allowNull: true },
		createdAt: DataTypes.DATE,
		updatedAt: DataTypes.DATE,
	},
	{ sequelize, tableName: "newsletter_subscribers", modelName: "NewsletterSubscriber" },
);
