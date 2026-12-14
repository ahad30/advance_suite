import { Heart } from "lucide-react";
import { Helmet } from "react-helmet-async";
import { useParams } from "react-router-dom";
import Breadcrumbs from "@/components/Breadcrumbs/Breadcrumbs";
import Button from "@/components/Button/Button";
import EmptyState from "@/components/EmptyState/EmptyState";
import ProductCard from "@/components/ProductCard/ProductCard";
import SectionHeading from "@/components/SectionHeading/SectionHeading";
import Skeleton from "@/components/Skeleton/Skeleton";
import { useGetFabricQuery } from "@/features/Catalog/catalogApi";
import SwatchZoom from "@/features/Fabrics/SwatchZoom";
import { useGetProductsQuery } from "@/features/Products/productsApi";
import useLocalStorageState from "@/Hooks/useLocalStorageState";
import { NotFound } from "@/Shared/ErrorPage/ErrorPage";
import { FAVOURITE_FABRICS_KEY, suitabilityOf } from "@/utils/fabricFacets";
import { cn } from "@/utils/helpers";

const PIECES_SHOWN = 8;

/** One cloth: swatch, specification, care, the ready-to-wear pieces made from it, and the way to order it wholesale. */
export default function FabricDetail() {
	const { slug } = useParams();
	const { data: fabric, error, isLoading, refetch } = useGetFabricQuery(slug);
	const pieces = useGetProductsQuery({ fabric: slug, limit: PIECES_SHOWN }, { skip: !fabric });
	const [favourites, setFavourites] = useLocalStorageState(FAVOURITE_FABRICS_KEY, []);

	if (isLoading) {
		return (
			<div className="container-page grid gap-10 py-14 md:grid-cols-2" aria-hidden="true">
				<Skeleton className="aspect-square w-full" />
				<Skeleton className="h-40 w-full" />
			</div>
		);
	}
	if (error && "status" in error && error.status === 404) return <NotFound />;
	if (!fabric) {
		return (
			<div className="container-page py-20">
				<EmptyState
					title="This cloth could not be loaded"
					action={
						<Button variant="outline" onClick={refetch}>
							Try again
						</Button>
					}
				/>
			</div>
		);
	}

	const saved = Array.isArray(favourites) ? favourites : [];
	const fav = saved.includes(fabric.slug);
	const suits = suitabilityOf(fabric);
	const slugParam = encodeURIComponent(fabric.slug);
	const spec = [
		["Composition", fabric.composition],
		["Weight", `${fabric.weightGsm} g/m²`],
		["Weave", fabric.weave],
		["Season", fabric.season],
		["Colour", fabric.color],
		["Mill", `${fabric.mill}, ${fabric.origin}`],
	];

	return (
		<>
			<Helmet>
				<title>{`${fabric.name} | Fabric library | Advance Suite`}</title>
				{fabric.description && <meta name="description" content={fabric.description} />}
			</Helmet>
			<div className="container-page pt-8">
				<Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Fabrics", to: "/fabrics" }, { label: fabric.name }]} />
			</div>
			<div className="container-page grid gap-10 py-10 md:grid-cols-2 lg:gap-16">
				{fabric.swatchImage ? (
					<SwatchZoom src={fabric.swatchImage} alt={`${fabric.name} swatch`} />
				) : (
					<span className="block aspect-square" style={{ backgroundColor: fabric.colorHex }} />
				)}
				<div>
					<div className="flex items-start justify-between gap-4">
						<div>
							<p className="eyebrow">Fabric library</p>
							<h1 className="mt-3 font-display text-display-sm font-medium" data-testid="fabric-title">
								{fabric.name}
							</h1>
						</div>
						<button
							type="button"
							aria-pressed={fav}
							aria-label={fav ? "Remove from favourites" : "Add to favourites"}
							onClick={() => setFavourites(fav ? saved.filter((s) => s !== fabric.slug) : [...saved, fabric.slug])}
							className="grid size-11 shrink-0 place-items-center border border-line transition-colors hover:border-ink"
							data-testid="fabric-favourite"
						>
							<Heart className={cn("size-5", fav && "fill-danger text-danger")} aria-hidden="true" />
						</button>
					</div>
					{fabric.description && <p className="mt-5 text-base text-ink-muted">{fabric.description}</p>}
					<dl className="mt-8 grid grid-cols-[8rem_1fr] gap-y-3 border-t border-line pt-6 text-sm">
						{spec.map(([k, v]) => (
							<div key={k} className="contents">
								<dt className="text-ink-muted">{k}</dt>
								<dd>{v}</dd>
							</div>
						))}
					</dl>
					{fabric.careNotes && (
						<div className="mt-8 border-t border-line pt-6">
							<h2 className="text-sm font-medium">Care</h2>
							<p className="mt-2 text-sm text-ink-muted">{fabric.careNotes}</p>
						</div>
					)}
					<div className="mt-8 border-t border-line pt-6">
						<h2 className="text-sm font-medium">Suggested for</h2>
						<p className="mt-3 flex flex-wrap gap-2" data-testid="fabric-suitability">
							{suits.categories.map((c) => (
								<span key={c.slug} className="border border-line px-2.5 py-1 text-xs">
									{c.label}
								</span>
							))}
						</p>
						<p className="mt-2 text-xs text-ink-muted">A suggestion from the weave and weight, not a rule.</p>
					</div>
					<div className="mt-10 flex flex-wrap gap-4">
						<Button to={`/quote?fabric=${slugParam}`} variant="accent" data-testid="fabric-wholesale">
							Quote in this cloth
						</Button>
						{suits.studio && (
							<Button to={`/suit-studio?fabric=${slugParam}`} variant="outline" data-testid="fabric-studio">
								Design a suit in it
							</Button>
						)}
						<Button to={`/quote?type=samples&sample=${slugParam}`} variant="outline" data-testid="fabric-sample">
							Request a sample
						</Button>
						{fabric.productCount > 0 && (
							<Button to={`/products?fabric=${encodeURIComponent(fabric.slug)}`} variant="outline">
								Ready-to-wear pieces
							</Button>
						)}
					</div>
					<p className="mt-4 text-xs text-ink-muted">
						Samples need no garment order or minimum quantity. Mill names and origins are demonstration data. The
						swatch is a generated illustration of the weave, not a photograph.
					</p>
				</div>
			</div>
			{pieces.data && pieces.data.rows.length > 0 && (
				<section aria-labelledby="fabric-pieces" className="border-t border-line bg-surface">
					<div className="container-page section-y">
						<SectionHeading id="fabric-pieces" eyebrow="Ready to wear" title={`Made in ${fabric.name}`} />
						<ul
							className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6"
							data-testid="fabric-pieces"
						>
							{pieces.data.rows.map((p) => (
								<li key={p.id}>
									<ProductCard product={p} />
								</li>
							))}
						</ul>
					</div>
				</section>
			)}
		</>
	);
}
