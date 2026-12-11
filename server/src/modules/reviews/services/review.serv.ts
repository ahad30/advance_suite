import configs from "@configs/config";
import sequelize from "@libs/db/connection";
import { ReviewModel } from "@models/index";
import { ProductServ } from "@modules/products/services/product.serv";
import { paginate, pageRequestFrom, type Page } from "@utils/db/paginate";
import { FIT_FEEDBACK_KEYS, REVIEW_SORT_KEYS, type FitFeedback } from "@utils/shared/constants";
import { validate } from "@utils/validation/validate";
import type { Order, Transaction } from "sequelize";
import { z } from "zod";

export interface PublicReview {
	id: string;
	authorName: string;
	rating: number;
	title: string;
	body: string;
	fitFeedback: FitFeedback | null;
	isVerified: boolean;
	createdAt: Date;
}

type ReviewSort = (typeof REVIEW_SORT_KEYS)[number];

//? authorEmail is stored for moderation only and never leaves the server
const PUBLIC_ATTRS = ["id", "authorName", "rating", "title", "body", "fitFeedback", "isVerified", "createdAt"] as const;

const ORDERS: Record<ReviewSort, Order> = {
	newest: [
		["createdAt", "DESC"],
		["id", "ASC"],
	],
	highest: [
		["rating", "DESC"],
		["createdAt", "DESC"],
		["id", "ASC"],
	],
	lowest: [
		["rating", "ASC"],
		["createdAt", "DESC"],
		["id", "ASC"],
	],
};

const blankToUndefined = (v: unknown) => (typeof v === "string" && v.trim() === "" ? undefined : v);

const listQuerySchema = z.object({
	rating: z.preprocess(blankToUndefined, z.coerce.number({ error: "Rating must be 1 to 5" }).int().min(1).max(5).optional()),
	sort: z.preprocess(
		blankToUndefined,
		z
			.enum(REVIEW_SORT_KEYS as unknown as [ReviewSort, ...ReviewSort[]], {
				error: `Sort must be one of ${REVIEW_SORT_KEYS.join(", ")}`,
			})
			.default("newest"),
	),
});

export const createReviewSchema = z.object({
	authorName: z.string({ error: "Name is required" }).trim().min(2, "Name is too short").max(80, "Name is too long"),
	authorEmail: z.preprocess(blankToUndefined, z.email("Enter a valid email address").max(160, "Email is too long").optional()),
	rating: z.coerce.number({ error: "Choose a rating from 1 to 5" }).int("Choose a rating from 1 to 5").min(1).max(5),
	title: z.string({ error: "Title is required" }).trim().min(3, "Title is too short").max(120, "Title is too long"),
	body: z
		.string({ error: "Review is required" })
		.trim()
		.min(10, "Tell us a little more (10 characters or more)")
		.max(5000, "Review is too long"),
	fitFeedback: z.preprocess(
		blankToUndefined,
		z.enum(FIT_FEEDBACK_KEYS as unknown as [FitFeedback, ...FitFeedback[]], { error: "Choose how it fits" }).optional(),
	),
});

export type CreateReviewInput = z.infer<typeof createReviewSchema>;

const toPublic = (r: ReviewModel): PublicReview => ({
	id: r.id,
	authorName: r.authorName,
	rating: r.rating,
	title: r.title,
	body: r.body,
	fitFeedback: r.fitFeedback,
	isVerified: r.isVerified,
	createdAt: r.createdAt,
});

/** GET /products/:slug/reviews: approved reviews only, optionally one star rating. */
async function list(slug: string, query: Record<string, unknown>): Promise<Page<PublicReview>> {
	const product = await ProductServ.findActiveBySlug(slug);
	const q = validate(listQuerySchema, query);
	const page = await paginate(
		ReviewModel,
		{
			where: { productId: product.id, isApproved: true, ...(q.rating ? { rating: q.rating } : {}) },
			attributes: [...PUBLIC_ATTRS],
			order: ORDERS[q.sort],
		},
		pageRequestFrom(query, { defaultLimit: 10, maxLimit: 50 }),
	);
	return { rows: page.rows.map(toPublic), meta: page.meta };
}

/** Recomputes the product's average and count from its approved reviews, inside the caller's transaction. */
async function recalcRating(productId: string, transaction: Transaction): Promise<void> {
	await sequelize.query(
		`UPDATE products p SET
			rating_avg = COALESCE(s.avg, 0),
			rating_count = s.count,
			updated_at = now()
		 FROM (SELECT round(avg(rating)::numeric, 2) AS avg, count(*)::int AS count
			FROM reviews WHERE product_id = :productId AND is_approved) s
		 WHERE p.id = :productId`,
		{ replacements: { productId }, transaction },
	);
}

/**
 * POST /products/:slug/reviews. With REVIEWS_AUTO_APPROVE on, the review is live at once and the product's rating moves
 * in the same transaction; with it off, the review waits for moderation and the rating is untouched.
 */
async function create(slug: string, body: unknown): Promise<{ review: PublicReview; isApproved: boolean }> {
	const input = validate(createReviewSchema, body);
	const product = await ProductServ.findActiveBySlug(slug);
	const isApproved = configs.REVIEWS_AUTO_APPROVE;
	const review = await sequelize.transaction(async (transaction) => {
		const created = await ReviewModel.create(
			{
				productId: product.id,
				userId: null,
				authorName: input.authorName,
				authorEmail: input.authorEmail ?? null,
				rating: input.rating,
				title: input.title,
				body: input.body,
				fitFeedback: input.fitFeedback ?? null,
				isVerified: false,
				isApproved,
			},
			{ transaction },
		);
		if (isApproved) await recalcRating(product.id, transaction);
		return created;
	});
	return { review: toPublic(review), isApproved };
}

export const ReviewServ = { list, create, recalcRating };
