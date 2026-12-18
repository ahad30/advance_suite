import { storage } from "@libs/storage/storage";
import { JournalPostModel } from "@models/index";
import { paginate, pageRequestFrom, type Page } from "@utils/db/paginate";
import { NotFoundError } from "@utils/shared/app-errors";
import { Op } from "sequelize";

export interface JournalCard {
	slug: string;
	title: string;
	excerpt: string;
	coverImage: string | null;
	tags: string[];
	author: string;
	readingMinutes: number;
	publishedAt: Date;
}

export interface JournalArticle extends JournalCard {
	body: string;
}

const CARD_ATTRS = ["slug", "title", "excerpt", "coverImage", "tags", "author", "readingMinutes", "publishedAt"] as const;

//? a post with a future publishedAt is scheduled, not live
const published = () => ({ publishedAt: { [Op.ne]: null, [Op.lte]: new Date() } });

const toCard = (p: JournalPostModel): JournalCard => ({
	slug: p.slug,
	title: p.title,
	excerpt: p.excerpt,
	coverImage: p.coverImage ? storage.url(p.coverImage) : null,
	tags: p.tags,
	author: p.author,
	readingMinutes: p.readingMinutes,
	publishedAt: p.publishedAt!,
});

/** GET /journal: published posts, newest first. */
async function list(query: Record<string, unknown>): Promise<Page<JournalCard>> {
	const page = await paginate(
		JournalPostModel,
		{
			where: published(),
			attributes: [...CARD_ATTRS],
			order: [
				["publishedAt", "DESC"],
				["id", "ASC"],
			],
		},
		pageRequestFrom(query, { defaultLimit: 12, maxLimit: 24 }),
	);
	return { rows: page.rows.map(toCard), meta: page.meta };
}

/** GET /journal/:slug: one published post with its Markdown body. */
async function show(slug: string): Promise<JournalArticle> {
	const post = await JournalPostModel.findOne({ where: { slug, ...published() } });
	if (!post) throw new NotFoundError({ message: "This article is not available." });
	return { ...toCard(post), body: post.body };
}

export const JournalServ = { list, show };
