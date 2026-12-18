import { useState } from "react";
import { Helmet } from "react-helmet-async";
import Button from "@/components/Button/Button";
import EmptyState from "@/components/EmptyState/EmptyState";
import Skeleton from "@/components/Skeleton/Skeleton";
import { useGetJournalQuery } from "@/features/Content/contentApi";
import JournalCard from "@/features/Journal/JournalCard";
import NewsletterCard from "@/features/Newsletter/NewsletterCard";
import PageHeader from "@/Shared/PageHeader/PageHeader";
import { cn } from "@/utils/helpers";

const ALL = "All";

/** The journal: every published post, the newest one large, filterable by its subject. */
export default function Journal() {
	const { data, isLoading, isError, refetch } = useGetJournalQuery({ limit: 24 });
	const [tag, setTag] = useState(ALL);
	const posts = data?.rows ?? [];
	const tags = [ALL, ...new Set(posts.flatMap((p) => p.tags))];
	const shown = tag === ALL ? posts : posts.filter((p) => p.tags.includes(tag));
	const [lead, ...rest] = shown;

	return (
		<>
			<Helmet>
				<title>Journal | Advance Suite</title>
				<meta
					name="description"
					content="Notes on cloth, construction, fit and care from the Advance Suite demo journal."
				/>
			</Helmet>
			<PageHeader
				crumbs={[{ label: "Journal" }]}
				eyebrow="Journal"
				title="From the atelier: notes on cloth, fit and care."
				intro="Short, practical pieces on how tailoring works. Demo articles written for this prototype."
			/>
			<div className="container-page py-12 md:py-16" data-testid="journal-page">
				{tags.length > 2 && (
					<div className="flex flex-wrap gap-2" role="group" aria-label="Filter by subject">
						{tags.map((t) => (
							<button
								key={t}
								type="button"
								onClick={() => setTag(t)}
								aria-pressed={t === tag}
								className={cn(
									"h-10 border px-4 text-xs uppercase tracking-[0.14em] transition-colors",
									t === tag ? "border-ink bg-ink text-bg" : "border-line hover:border-ink",
								)}
								data-testid={`journal-tag-${t.toLowerCase()}`}
							>
								{t}
							</button>
						))}
					</div>
				)}

				{isLoading ? (
					<div className="mt-10 grid grid-cols-1 gap-10 md:grid-cols-2" aria-hidden="true">
						<Skeleton className="aspect-[4/3] w-full" />
						<Skeleton className="aspect-[4/3] w-full" />
					</div>
				) : isError ? (
					<EmptyState
						className="mt-10"
						title="The journal could not be loaded"
						action={
							<Button variant="outline" onClick={refetch}>
								Try again
							</Button>
						}
					/>
				) : !lead ? (
					<EmptyState className="mt-10" title="Nothing here yet" />
				) : (
					<>
						<JournalCard post={lead} size="lead" className="mt-10" testId={`journal-card-${lead.slug}`} />
						<div className="mt-16 grid gap-x-10 gap-y-14 border-t border-line pt-14 md:grid-cols-2 lg:grid-cols-3">
							{rest.map((p) => (
								<JournalCard key={p.slug} post={p} testId={`journal-card-${p.slug}`} />
							))}
						</div>
					</>
				)}

				<NewsletterCard source="journal" testId="journal-newsletter" className="mx-auto mt-24 max-w-3xl" />
			</div>
		</>
	);
}
