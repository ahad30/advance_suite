import { FIT_KEYS, MIN_SEARCH_LENGTH, SIZES, SORT_KEYS, type Fit, type Size, type SortKey } from "@utils/shared/constants";
import { validate } from "@utils/validation/validate";
import { z } from "zod";

/** Filters shared by GET /products and GET /products/facets, already validated and normalised. */
export interface ProductFilters {
	categories: string[];
	collection: string | null;
	fabric: string | null;
	sizes: Size[];
	colors: string[];
	fits: Fit[];
	minPrice: number | null;
	maxPrice: number | null;
	inStock: boolean;
	isNew: boolean;
	q: string | null;
	sort: SortKey | null;
}

export type FacetGroup = "categories" | "sizes" | "colors" | "fabric" | "fits" | "price";

const SLUG = /^[a-z0-9-]+$/;
const SIZE_BY_UPPER = new Map(SIZES.map((s) => [s.toUpperCase(), s]));

const blankToUndefined = (v: unknown) => (typeof v === "string" && v.trim() === "" ? undefined : v);

/** "solids, Evening,,solids" -> ["solids", "evening"] */
const commaList = <T extends z.ZodType<string>>(item: T) =>
	z.preprocess(
		(v) =>
			typeof v === "string"
				? v
						.split(",")
						.map((s) => s.trim())
						.filter(Boolean)
				: v,
		z
			.array(item)
			.max(30, "Too many values")
			.transform((list) => [...new Set(list)]),
	);

const slug = (label: string) =>
	z.string().trim().toLowerCase().max(140).regex(SLUG, `${label} must be a slug like "checks-and-plaids"`);

const cents = (label: string) =>
	z.preprocess(
		blankToUndefined,
		z.coerce
			.number({ error: `${label} must be a whole number of cents` })
			.int(`${label} must be a whole number of cents`)
			.min(0, `${label} cannot be negative`)
			.max(10_000_000, `${label} is too large`)
			.optional(),
	);

const flag = z.preprocess(
	blankToUndefined,
	z
		.enum(["1", "0", "true", "false"], { error: "Use 1 or 0" })
		.optional()
		.transform((v) => v === "1" || v === "true"),
);

const productQuerySchema = z
	.object({
		category: z.preprocess(blankToUndefined, commaList(slug("category")).optional()),
		collection: z.preprocess(blankToUndefined, slug("collection").optional()),
		fabric: z.preprocess(blankToUndefined, slug("fabric").optional()),
		size: z.preprocess(
			blankToUndefined,
			commaList(
				z.string().transform((s, ctx) => {
					const size = SIZE_BY_UPPER.get(s.toUpperCase());
					if (!size) {
						ctx.addIssue({ code: "custom", message: `Unknown size "${s}"` });
						return z.NEVER;
					}
					return size;
				}),
			).optional(),
		),
		color: z.preprocess(blankToUndefined, commaList(z.string().trim().toLowerCase().max(60)).optional()),
		fit: z.preprocess(
			blankToUndefined,
			commaList(
				z.enum(FIT_KEYS as unknown as [Fit, ...Fit[]], { error: `Fit must be one of ${FIT_KEYS.join(", ")}` }),
			).optional(),
		),
		minPrice: cents("minPrice"),
		maxPrice: cents("maxPrice"),
		inStock: flag,
		isNew: flag,
		q: z.preprocess(
			blankToUndefined,
			z
				.string()
				.trim()
				.min(MIN_SEARCH_LENGTH, `Search needs at least ${MIN_SEARCH_LENGTH} characters`)
				.max(100, "Search is too long")
				.optional(),
		),
		sort: z.preprocess(
			blankToUndefined,
			z
				.enum(SORT_KEYS as unknown as [SortKey, ...SortKey[]], { error: `Sort must be one of ${SORT_KEYS.join(", ")}` })
				.optional(),
		),
	})
	.refine((v) => v.minPrice === undefined || v.maxPrice === undefined || v.minPrice <= v.maxPrice, {
		path: ["maxPrice"],
		message: "maxPrice must be at least minPrice",
	});

/** Reads the shop filters from a query string. Unknown parameters are ignored; bad values throw a 422 listing each field. */
export function parseProductQuery(query: Record<string, unknown>): ProductFilters {
	const v = validate(productQuerySchema, query);
	return {
		categories: v.category ?? [],
		collection: v.collection ?? null,
		fabric: v.fabric ?? null,
		sizes: (v.size ?? []) as Size[],
		colors: v.color ?? [],
		fits: v.fit ?? [],
		minPrice: v.minPrice ?? null,
		maxPrice: v.maxPrice ?? null,
		inStock: v.inStock,
		isNew: v.isNew,
		q: v.q ?? null,
		sort: v.sort ?? null,
	};
}

/** The same filters with one group cleared, so a facet can count the options a shopper could still add to it. */
export function withoutGroup(filters: ProductFilters, group: FacetGroup): ProductFilters {
	switch (group) {
		case "categories":
			return { ...filters, categories: [] };
		case "sizes":
			return { ...filters, sizes: [] };
		case "colors":
			return { ...filters, colors: [] };
		case "fabric":
			return { ...filters, fabric: null };
		case "fits":
			return { ...filters, fits: [] };
		case "price":
			return { ...filters, minPrice: null, maxPrice: null };
	}
}

/**
 * Turns free text into a prefix tsquery: "char flann" -> "char:* & flann:*", so search matches while the shopper is still typing.
 * Returns null when no searchable word is left.
 */
export function prefixTsQuery(text: string): string | null {
	const words = text
		.toLowerCase()
		.normalize("NFD")
		.replace(/[̀-ͯ]/g, "")
		.split(/[^a-z0-9]+/)
		.filter((w) => w.length > 0)
		.slice(0, 8);
	return words.length ? words.map((w) => `${w}:*`).join(" & ") : null;
}
