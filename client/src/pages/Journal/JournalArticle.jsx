import { motion, useScroll, useSpring } from "motion/react";
import { Helmet } from "react-helmet-async";
import { useParams } from "react-router-dom";
import Badge from "@/components/Badge/Badge";
import Breadcrumbs from "@/components/Breadcrumbs/Breadcrumbs";
import Button from "@/components/Button/Button";
import EmptyState from "@/components/EmptyState/EmptyState";
import Skeleton from "@/components/Skeleton/Skeleton";
import { useGetJournalPostQuery, useGetJournalQuery } from "@/features/Content/contentApi";
import JournalCard from "@/features/Journal/JournalCard";
import Markdown from "@/features/Journal/Markdown";
import NewsletterCard from "@/features/Newsletter/NewsletterCard";
import { NotFound } from "@/Shared/ErrorPage/ErrorPage";
import { formatDate } from "@/utils/formatters";

/** A thin brass bar along the top edge that fills as the article is read. */
function ReadingProgress() {
	const { scrollYProgress } = useScroll();
	const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 30 });
	return (
		<motion.div
			aria-hidden="true"
			style={{ scaleX }}
			className="fixed inset-x-0 top-0 z-50 h-0.5 origin-left bg-brass"
			data-testid="journal-progress"
		/>
	);
}

/** One journal post: cover, title, reading time, the body, and two more posts to read next. */
export default function JournalArticle() {
	const { slug } = useParams();
	const { data: post, error, isLoading, refetch } = useGetJournalPostQuery(slug);
	const more = useGetJournalQuery({ limit: 3 }, { skip: !post });

	if (isLoading) {
		return (
			<div className="container-page max-w-3xl py-14" aria-hidden="true">
				<Skeleton className="h-12 w-3/4" />
				<Skeleton className="mt-8 aspect-[16/10] w-full" />
			</div>
		);
	}
	if (error && "status" in error && error.status === 404) return <NotFound />;
	if (!post) {
		return (
			<div className="container-page py-20">
				<EmptyState
					title="This article could not be loaded"
					action={
						<Button variant="outline" onClick={refetch}>
							Try again
						</Button>
					}
				/>
			</div>
		);
	}

	const next = (more.data?.rows ?? []).filter((p) => p.slug !== post.slug).slice(0, 2);

	return (
		<>
			<Helmet>
				<title>{`${post.title} | Journal | Advance Suite`}</title>
				<meta name="description" content={post.excerpt} />
			</Helmet>
			<ReadingProgress />
			<article data-testid="journal-article">
				<header className="container-page max-w-4xl pt-8">
					<Breadcrumbs
						items={[{ label: "Home", to: "/" }, { label: "Journal", to: "/journal" }, { label: post.title }]}
					/>
					<div className="mt-10 flex flex-wrap items-center gap-3">
						{post.tags.map((t) => (
							<Badge key={t}>{t}</Badge>
						))}
						<Badge tone="sold_out">Demo article</Badge>
					</div>
					<h1 className="mt-5 font-display text-display-md font-medium text-balance">{post.title}</h1>
					<p className="mt-5 max-w-2xl text-lg text-ink-muted">{post.excerpt}</p>
					<p className="mt-6 text-2xs uppercase text-ink-muted">
						{post.author} · <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time> ·{" "}
						{post.readingMinutes} min read
					</p>
				</header>
				{post.coverImage && (
					<div className="container-page mt-10 max-w-6xl">
						<img src={post.coverImage} alt="" className="aspect-[16/9] w-full object-cover" />
					</div>
				)}
				<Markdown
					source={post.body}
					className="container-page mt-12 max-w-[68ch] text-lg leading-relaxed text-ink/90 first-letter:float-left first-letter:mr-3 first-letter:font-display first-letter:text-7xl first-letter:leading-[0.8] first-letter:text-brass"
				/>
			</article>

			{next.length > 0 && (
				<section aria-labelledby="journal-next" className="mt-24 bg-surface section-y">
					<div className="container-page">
						<h2 id="journal-next" className="font-display text-display-sm font-medium">
							Read next
						</h2>
						<div className="mt-10 grid gap-12 md:grid-cols-2">
							{next.map((p) => (
								<JournalCard key={p.slug} post={p} testId={`journal-next-${p.slug}`} />
							))}
						</div>
					</div>
				</section>
			)}
			<div className="container-page py-20">
				<NewsletterCard source="journal" testId="journal-article-newsletter" className="mx-auto max-w-3xl" />
			</div>
		</>
	);
}
