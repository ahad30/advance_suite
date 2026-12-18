import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import MaskReveal from "@/components/MaskReveal/MaskReveal";
import Skeleton from "@/components/Skeleton/Skeleton";
import { useGetJournalQuery } from "@/features/Content/contentApi";
import JournalCard from "@/features/Journal/JournalCard";
import useNearViewport from "@/Hooks/useNearViewport";

const PARAMS = { limit: 4 };

/** The latest four journal posts: one large, three listed alongside. Hidden when the journal has nothing published. */
export default function HomeJournal() {
	const [ref, near] = useNearViewport();
	const { data, isLoading, isError } = useGetJournalQuery(PARAMS, { skip: !near });

	if (isError || (data && data.rows.length === 0)) return <div ref={ref} />;
	const loading = !near || isLoading || !data;
	const [lead, ...rest] = data?.rows ?? [];

	return (
		<section
			ref={ref}
			aria-labelledby="home-journal"
			className="bg-surface section-y"
			aria-busy={loading}
			data-testid="home-journal"
		>
			<div className="container-page">
				<div className="flex flex-col gap-6 border-b border-line pb-8 sm:flex-row sm:items-end sm:justify-between">
					<div>
						<p className="eyebrow">The journal</p>
						<h2 id="home-journal" className="mt-4 font-display text-display-md font-medium leading-none">
							<MaskReveal>
								From the <span className="italic">atelier</span>
							</MaskReveal>
						</h2>
					</div>
					<Link
						to="/journal"
						className="link-underline inline-flex items-center gap-2 self-start text-xs uppercase tracking-[0.14em] sm:self-auto"
						data-testid="home-journal-all"
					>
						All articles <ArrowRight aria-hidden="true" className="size-3.5" />
					</Link>
				</div>

				{loading ? (
					<div className="mt-12 grid gap-10 lg:grid-cols-12" aria-hidden="true">
						<Skeleton className="aspect-[4/3] w-full lg:col-span-7" />
						<div className="grid min-w-0 grid-cols-1 content-start gap-8 lg:col-span-5">
							{[0, 1, 2].map((i) => (
								<Skeleton key={i} className="h-32 w-full" />
							))}
						</div>
					</div>
				) : (
					<div className="mt-12 grid gap-14 lg:grid-cols-12 lg:gap-16">
						<JournalCard post={lead} size="lead" className="lg:col-span-7" testId={`home-journal-${lead.slug}`} />
						<div className="grid content-start gap-8 lg:col-span-5 lg:gap-10 lg:border-l lg:border-line lg:pl-12">
							{rest.map((p) => (
								<JournalCard key={p.slug} post={p} size="compact" testId={`home-journal-${p.slug}`} />
							))}
						</div>
					</div>
				)}
			</div>
		</section>
	);
}
