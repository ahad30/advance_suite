import type { FindAndCountOptions, Model, ModelStatic } from "sequelize";

export interface PageMeta {
	page: number;
	limit: number;
	total: number;
	totalPages: number;
}

export interface PageRequest {
	page: number;
	limit: number;
	offset: number;
}

export interface Page<T> {
	rows: T[];
	meta: PageMeta;
}

export const DEFAULT_LIMIT = 24;
export const MAX_LIMIT = 60;

const positiveInt = (raw: unknown): number | null => {
	const n = Number(Array.isArray(raw) ? raw[raw.length - 1] : raw);
	return Number.isInteger(n) && n > 0 ? n : null;
};

/** Reads `page` and `limit` from a query string; bad values fall back to page 1 and the default limit, and limit is capped. */
export const pageRequestFrom = (
	query: Record<string, unknown>,
	opts: { defaultLimit?: number; maxLimit?: number } = {},
): PageRequest => {
	const maxLimit = opts.maxLimit ?? MAX_LIMIT;
	const page = positiveInt(query.page) ?? 1;
	const limit = Math.min(positiveInt(query.limit) ?? opts.defaultLimit ?? DEFAULT_LIMIT, maxLimit);
	return { page, limit, offset: (page - 1) * limit };
};

export const buildPageMeta = (total: number, pr: PageRequest): PageMeta => ({
	page: pr.page,
	limit: pr.limit,
	total,
	totalPages: Math.max(1, Math.ceil(total / pr.limit)),
});

/** findAndCountAll with `distinct` so eager-loaded hasMany rows never inflate `total`. */
export async function paginate<M extends Model>(
	model: ModelStatic<M>,
	options: Omit<FindAndCountOptions, "limit" | "offset">,
	pr: PageRequest,
): Promise<Page<M>> {
	const { rows, count } = await model.findAndCountAll({
		...options,
		distinct: true,
		limit: pr.limit,
		offset: pr.offset,
	} as FindAndCountOptions);
	return { rows: rows as M[], meta: buildPageMeta(count as unknown as number, pr) };
}
