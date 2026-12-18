import { ArrowRight } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import Button from "@/components/Button/Button";
import MaskReveal from "@/components/MaskReveal/MaskReveal";
import Skeleton from "@/components/Skeleton/Skeleton";
import { FABRIC_PREVIEW_PARAMS, useGetFabricsQuery } from "@/features/Catalog/catalogApi";
import SwatchZoom from "@/features/Fabrics/SwatchZoom";
import useNearViewport from "@/Hooks/useNearViewport";
import { suitabilityOf } from "@/utils/fabricFacets";
import { cn } from "@/utils/helpers";
import { fabricPath } from "@/utils/navigation";

const SHOWN = 8;

/**
 * The fabric library as a tactile close-up: the chosen cloth large enough to zoom into, its facts from the library,
 * and the ways on (sample, Studio, full library). Hidden when the library has nothing to show.
 */
export default function FabricLibrary() {
	const [ref, near] = useNearViewport();
	const { data, isLoading, isError } = useGetFabricsQuery(FABRIC_PREVIEW_PARAMS, { skip: !near });
	const [selected, setSelected] = useState(/** @type {string | undefined} */ (undefined));

	if (isError || (data && data.rows.length === 0)) return <div ref={ref} />;
	const fabrics = [...(data?.rows ?? [])].sort((a, b) => b.productCount - a.productCount).slice(0, SHOWN);
	const current = fabrics.find((f) => f.slug === selected) ?? fabrics[0];
	const loading = !near || isLoading || !current;

	return (
		<section
			ref={ref}
			aria-labelledby="home-fabrics"
			className="bg-surface section-y"
			aria-busy={loading}
			data-testid="home-fabric-library"
		>
			<div className="container-page grid gap-12 lg:grid-cols-12 lg:gap-16">
				<div className="lg:col-span-7">
					{loading ? (
						<Skeleton className="aspect-square w-full" />
					) : current.swatchImage ? (
						<SwatchZoom key={current.slug} src={current.swatchImage} alt={`${current.name} swatch`} lens />
					) : (
						<span className="block aspect-square" style={{ backgroundColor: current.colorHex }} />
					)}
				</div>

				<div className="flex flex-col lg:col-span-5">
					<p className="eyebrow">The fabric library</p>
					<h2 id="home-fabrics" className="mt-4 font-display text-display-sm font-medium text-balance">
						<MaskReveal>Begin with the cloth.</MaskReveal>
					</h2>
					<p className="mt-4 max-w-md text-base text-ink-muted">
						Every garment, wholesale or ready to wear, starts here. These are the cloths used most in the catalogue.
					</p>

					<ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-1 sm:grid-cols-2" aria-label="Cloths">
						{loading
							? Array.from({ length: 6 }, (_, i) => (
									<li key={i}>
										<Skeleton className="my-2 h-7 w-full" />
									</li>
								))
							: fabrics.map((f) => (
									<li key={f.slug}>
										<button
											type="button"
											onClick={() => setSelected(f.slug)}
											aria-pressed={f.slug === current.slug}
											className={cn(
												"flex min-h-11 w-full items-center gap-3 border-b py-2 text-left text-sm transition-colors duration-150",
												f.slug === current.slug
													? "border-ink text-ink"
													: "border-line text-ink-muted hover:text-ink",
											)}
											data-testid={`home-fabric-${f.slug}`}
										>
											<span
												aria-hidden="true"
												className="size-6 shrink-0 rounded-full bg-cover bg-center ring-1 ring-black/10"
												style={{
													backgroundColor: f.colorHex,
													backgroundImage: f.swatchImage ? `url(${f.swatchImage})` : undefined,
												}}
											/>
											<span className="truncate">{f.name}</span>
										</button>
									</li>
								))}
					</ul>

					{!loading && (
						<div aria-live="polite" data-testid="home-fabric-detail" data-slug={current.slug}>
							<dl className="mt-8 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
								<dt className="text-ink-muted">Composition</dt>
								<dd>{current.composition}</dd>
								<dt className="text-ink-muted">Colour</dt>
								<dd>{current.color}</dd>
								<dt className="text-ink-muted">Weight</dt>
								<dd>{current.weightGsm} g/m²</dd>
								<dt className="text-ink-muted">Weave</dt>
								<dd>{current.weave}</dd>
								<dt className="text-ink-muted">Season</dt>
								<dd>{current.season}</dd>
							</dl>
							<p className="mt-3 text-xs text-ink-muted">Mill and origin are demonstration data.</p>

							<div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
								<Button
									to={`/quote?type=samples&sample=${current.slug}`}
									variant="primary"
									data-testid="home-fabric-sample"
								>
									Request a sample
								</Button>
								{suitabilityOf(current).studio && (
									<Button
										to={`/suit-studio?fabric=${current.slug}`}
										variant="outline"
										data-testid="home-fabric-design"
									>
										Design a suit in this cloth
									</Button>
								)}
							</div>
							<div className="mt-6 flex flex-wrap gap-x-8 gap-y-3 text-xs uppercase tracking-[0.14em]">
								<Link to={fabricPath(current.slug)} className="link-underline" data-testid="home-fabric-more">
									About this cloth
								</Link>
								<Link
									to="/fabrics"
									className="link-underline inline-flex items-center gap-2"
									data-testid="home-fabric-all"
								>
									Explore all fabrics <ArrowRight aria-hidden="true" className="size-3.5" />
								</Link>
							</div>
						</div>
					)}
				</div>
			</div>
		</section>
	);
}
