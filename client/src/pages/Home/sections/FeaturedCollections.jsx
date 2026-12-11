import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import ResponsiveImage from "@/components/ResponsiveImage/ResponsiveImage";
import Reveal from "@/components/Reveal/Reveal";
import SectionHeading from "@/components/SectionHeading/SectionHeading";
import Skeleton from "@/components/Skeleton/Skeleton";
import { useGetCollectionsQuery } from "@/features/Catalog/catalogApi";
import { pluralize } from "@/utils/helpers";
import { collectionPath } from "@/utils/navigation";

/** The collections, featured first: a horizontal rail on phones, a grid on wider screens. Hidden if none load. */
export default function FeaturedCollections() {
	const { data, isLoading, isError } = useGetCollectionsQuery();
	if (isError || (data && data.length === 0)) return null;

	return (
		<section aria-labelledby="home-collections" className="bg-surface section-y" aria-busy={isLoading}>
			<div className="container-page">
				<SectionHeading id="home-collections" eyebrow="Edited for the season" title="Collections" />
			</div>
			<ul className="container-page mt-12 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 md:grid md:grid-cols-2 md:gap-6 md:overflow-visible lg:grid-cols-4">
				{isLoading
					? Array.from({ length: 4 }, (_, i) => (
							<li key={i} className="w-[78%] shrink-0 md:w-auto">
								<Skeleton className="aspect-[3/4] w-full" />
							</li>
						))
					: data.map((c, i) => (
							<li key={c.slug} className="w-[78%] shrink-0 snap-start md:w-auto">
								<Reveal delay={i * 0.08}>
									<Link
										to={collectionPath(c.slug)}
										className="group relative block overflow-hidden"
										data-testid={`home-collection-${c.slug}`}
									>
										{c.heroImage ? (
											<ResponsiveImage
												src={c.heroImage}
												alt=""
												aspect="aspect-[3/4]"
												imgClassName="transition-transform duration-600 ease-out group-hover:scale-[1.03]"
											/>
										) : (
											<span className="block aspect-[3/4] bg-surface-2" />
										)}
										<span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/80 to-transparent p-6 pt-20 text-bg">
											<span className="block font-display text-2xl">{c.name}</span>
											<span className="mt-2 inline-flex items-center gap-2 text-xs uppercase tracking-[0.14em]">
												{pluralize(c.productCount, "piece")}
												<ArrowRight
													aria-hidden="true"
													className="size-4 transition-transform duration-150 group-hover:translate-x-1"
												/>
											</span>
										</span>
									</Link>
								</Reveal>
							</li>
						))}
			</ul>
		</section>
	);
}
