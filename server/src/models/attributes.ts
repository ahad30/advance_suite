import { DataTypes, type ModelAttributeColumnOptions } from "sequelize";

export const uuidPk: ModelAttributeColumnOptions = { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4 };

export const uuidFk = (allowNull = false): ModelAttributeColumnOptions => ({ type: DataTypes.UUID, allowNull });

//* Money is integer cents everywhere; nullable only where "no value" means something (e.g. no compare-at price)
export const cents = (allowNull = false, defaultValue?: number): ModelAttributeColumnOptions => ({
	type: DataTypes.INTEGER,
	allowNull,
	...(defaultValue === undefined ? {} : { defaultValue }),
	validate: { min: 0 },
});

/** A string column limited to the given keys; the migration adds the matching CHECK constraint. */
export const oneOf = (values: readonly string[], defaultValue?: string, allowNull = false): ModelAttributeColumnOptions => ({
	type: DataTypes.STRING(32),
	allowNull,
	...(defaultValue === undefined ? {} : { defaultValue }),
	validate: { isIn: [values as string[]] },
});

export const stringArray = (): ModelAttributeColumnOptions => ({
	type: DataTypes.ARRAY(DataTypes.STRING),
	allowNull: false,
	defaultValue: [],
});
