import { Helmet } from "react-helmet-async";
import { Link, useSearchParams } from "react-router-dom";
import Button from "@/components/Button/Button";
import EmptyState from "@/components/EmptyState/EmptyState";
import ResponsiveImage from "@/components/ResponsiveImage/ResponsiveImage";
import Skeleton from "@/components/Skeleton/Skeleton";
import { useGetFabricsQuery } from "@/features/Catalog/catalogApi";
import PageHeader from "@/Shared/PageHeader/PageHeader";
import { cn } from "@/utils/helpers";
import { fabricPath } from "@/utils/navigation";

//? the library is small (under 50 cloths), so it loads in one request and filters in the browser
const LIBRARY_PARAMS = { limit: 48 };

/** The fabric library: every cloth with its swatch, mill and weight, filterable by season. */
export default function Fabrics() {
	const { data, isLoading, isError, refetch } = useGetFabricsQuery(LIBRARY_PARAMS);
	const [params, setParams] = useSearchParams();
	const season = params.get("season");
	const seasons = data?.meta.options.seasons ?? [];
	const fabrics = (data?.rows ?? []).filter((f) => !season || f.season === season);

	return (
		<>
			<Helmet>
				<title>Fabric library | Advance Suite</title>
				<meta name="description" content="The cloths behind every garment: composition, weight, weave and season." />
			</Helmet>
			<PageHeader
				crumbs={[{ label: "Fabrics" }]}
				eyebrow="Fabric library"
				title="The cloth behind every garment."
				intro="Each cloth can be chosen for a wholesale order or found in the ready-to-wear line. Mills and origins are demonstration data."
			/>
			<div className="container-page py-10 lg:py-14">
				{seasons.length > 0 && (
					<nav aria-label="Filter by season" className="flex flex-wrap gap-2 border-b border-line pb-6">
						{[null, ...seasons].map((s) => {
							const active = s === season;
							return (
								<button
									key={s ?? "all"}
									type="button"
									aria-pressed={active}
									onClick={() => setParams(s ? { season: s } : {}, { preventScrollReset: true })}
									className={cn(
										"h-9 border px-4 text-xs uppercase tracking-[0.12em] transition-colors",
										active ? "border-ink bg-ink text-bg" : "border-line hover:border-ink",
									)}
									data-testid={`fabrics-season-${s ? s.toLowerCase().replace(/[^a-z]+/g, "-") : "all"}`}
								>
									{s ?? "All"}
								</button>
							);
						})}
					</nav>
				)}
				{isError ? (
					<EmptyState
						className="mt-10"
						title="The fabric library could not be loaded"
						action={
							<Button variant="outline" onClick={refetch}>
								Try again
							</Button>
						}
					/>
				) : (
					<ul
						className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 md:gap-x-6 lg:grid-cols-4"
						data-testid="fabrics-grid"
					>
						{isLoading
							? Array.from({ length: 8 }, (_, i) => (
									<li key={i} aria-hidden="true">
										<Skeleton className="aspect-square w-full" />
										<Skeleton className="mt-3 h-4 w-2/3" />
									</li>
								))
							: fabrics.map((f) => (
									<li key={f.slug}>
										<Link to={fabricPath(f.slug)} className="group block" data-testid={`fabric-${f.slug}`}>
											{f.swatchImage ? (
												<ResponsiveImage
													src={f.swatchImage}
													alt=""
													aspect="aspect-square"
													imgClassName="transition-transform duration-600 ease-out group-hover:scale-105"
												/>
											) : (
												<span className="block aspect-square" style={{ backgroundColor: f.colorHex }} />
											)}
											<span className="mt-3 block font-display text-xl">{f.name}</span>
											<span className="mt-1 block text-xs text-ink-muted">
												{f.composition} · {f.weightGsm} g/m²
											</span>
											<span className="mt-0.5 block text-xs text-ink-muted">
												{f.weave} · {f.season}
											</span>
										</Link>
									</li>
								))}
					</ul>
				)}
			</div>
		</>
	);
}
