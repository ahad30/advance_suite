import { Link } from "react-router-dom";
import Button from "@/components/Button/Button";
import EmptyState from "@/components/EmptyState/EmptyState";
import ResponsiveImage from "@/components/ResponsiveImage/ResponsiveImage";
import Reveal from "@/components/Reveal/Reveal";
import SectionHeading from "@/components/SectionHeading/SectionHeading";
import Skeleton from "@/components/Skeleton/Skeleton";
import { useGetCategoriesQuery } from "@/features/Catalog/catalogApi";
import { pluralize } from "@/utils/helpers";
import { categoryPath } from "@/utils/navigation";

/** "Shop by category": one tile per active category, with its photo and live product count. */
export default function CategoryTiles() {
	const { data, isLoading, isError, refetch } = useGetCategoriesQuery();

	return (
		<section aria-labelledby="home-categories" className="container-page section-y" aria-busy={isLoading}>
			<SectionHeading
				id="home-categories"
				eyebrow="Ready to wear"
				title="Shop by category"
				action={
					<Button to="/products" variant="link">
						Shop everything
					</Button>
				}
			/>
			{isError ? (
				<EmptyState
					title="Categories could not be loaded"
					message="Check your connection and try again."
					action={
						<Button variant="outline" onClick={refetch}>
							Try again
						</Button>
					}
					data-testid="home-categories-error"
				/>
			) : (
				<ul className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6">
					{isLoading
						? Array.from({ length: 6 }, (_, i) => (
								<li key={i}>
									<Skeleton className="aspect-product w-full" />
									<Skeleton className="mt-4 h-5 w-32" />
								</li>
							))
						: data.map((c, i) => (
								<li key={c.slug}>
									<Reveal delay={(i % 3) * 0.08}>
										<Link
											to={categoryPath(c.slug)}
											className="group block"
											data-testid={`home-category-${c.slug}`}
										>
											{c.image ? (
												<ResponsiveImage
													src={c.image}
													alt=""
													aspect="aspect-product"
													imgClassName="transition-transform duration-600 ease-out group-hover:scale-[1.03]"
												/>
											) : (
												<span className="block aspect-product bg-surface-2" />
											)}
											<span className="mt-3 flex flex-col gap-1 sm:mt-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
												<span className="font-display text-xl sm:text-2xl">{c.name}</span>
												<span className="shrink-0 text-xs text-ink-muted">
													{pluralize(c.productCount, "piece")}
												</span>
											</span>
										</Link>
									</Reveal>
								</li>
							))}
				</ul>
			)}
		</section>
	);
}
