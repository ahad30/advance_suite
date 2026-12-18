import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "@/utils/helpers";
import { formatDate } from "@/utils/formatters";

/**
 * One journal post as a card: cover that leans in on hover, tag, date and reading time, title and excerpt.
 * @param {{ post: import("@/features/Content/contentApi").JournalCard, size?: "lead" | "regular" | "compact", tone?: "light" | "dark", className?: string, testId?: string }} props
 */
export default function JournalCard({ post, size = "regular", tone = "light", className, testId }) {
	const lead = size === "lead";
	const compact = size === "compact";
	return (
		<article
			className={cn(
				"group relative",
				compact && "grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-start gap-5 sm:gap-6",
				className,
			)}
			data-testid={testId}
		>
			<div
				className={cn(
					"relative overflow-hidden bg-surface-2",
					lead ? "aspect-[4/3] lg:aspect-[16/11]" : compact ? "aspect-square" : "aspect-[4/3]",
				)}
			>
				{post.coverImage && (
					<img
						src={post.coverImage}
						alt=""
						loading="lazy"
						decoding="async"
						className="size-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.06] motion-reduce:transition-none"
					/>
				)}
				{post.tags[0] && !compact && (
					<span className="absolute left-4 top-4 bg-[#F3EEE4] px-2.5 py-1 text-[10px] uppercase tracking-[0.18em] text-[#1E1C1A]">
						{post.tags[0]}
					</span>
				)}
				<span
					aria-hidden="true"
					className="absolute bottom-4 right-4 grid size-11 translate-y-2 place-items-center rounded-full bg-[#F3EEE4] text-[#1E1C1A] opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 motion-reduce:transition-none"
				>
					<ArrowUpRight className="size-4" />
				</span>
			</div>
			<div>
				<p
					className={cn(
						compact ? "text-2xs uppercase" : "mt-5 text-2xs uppercase",
						tone === "dark" ? "text-[#F3EEE4]/55" : "text-ink-muted",
					)}
				>
					{compact && post.tags[0] && <span className="text-brass">{post.tags[0]} · </span>}
					<time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time> · {post.readingMinutes} min read
				</p>
				<h3
					className={cn(
						"mt-2 font-display font-medium leading-tight text-balance",
						lead ? "text-3xl sm:text-4xl" : compact ? "text-xl sm:text-2xl" : "text-2xl",
					)}
				>
					<Link
						to={`/journal/${post.slug}`}
						className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-left-bottom bg-no-repeat transition-[background-size] duration-500 after:absolute after:inset-0 group-hover:bg-[length:100%_1px] focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-brass"
					>
						{post.title}
					</Link>
				</h3>
				<p
					className={cn(
						"mt-3",
						compact ? "hidden text-sm sm:block" : "text-base",
						lead && "max-w-xl",
						tone === "dark" ? "text-[#F3EEE4]/70" : "text-ink-muted",
					)}
				>
					{post.excerpt}
				</p>
			</div>
		</article>
	);
}
