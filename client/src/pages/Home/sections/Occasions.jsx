import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import Button from "@/components/Button/Button";
import MaskReveal from "@/components/MaskReveal/MaskReveal";
import Skeleton from "@/components/Skeleton/Skeleton";
import { ASSET_CAPTIONS } from "@/content/heroAssets";
import { homeAsset } from "@/content/homeAssets";
import { OCCASIONS } from "@/content/homeContent";
import { useGetCategoriesQuery, useGetCollectionsQuery } from "@/features/Catalog/catalogApi";
import useNearViewport from "@/Hooks/useNearViewport";
import { cn, pluralize } from "@/utils/helpers";
import { categoryPath, collectionPath } from "@/utils/navigation";
import DrawnSuit from "./parts/DrawnSuit";

//? an asymmetric editorial grid: one tall lead, then pairs of differing widths
const LAYOUT = [
	"lg:col-span-7 lg:row-span-2 aspect-[4/5] sm:aspect-[16/11] lg:aspect-auto",
	"lg:col-span-5 aspect-[16/10]",
	"lg:col-span-5 aspect-[16/10]",
	"lg:col-span-5 aspect-[16/10] lg:aspect-[4/3]",
	"lg:col-span-7 aspect-[16/10] lg:aspect-auto",
];

/** The occasion's live entry in the catalogue, or null when it is missing or empty. */
function resolve(occasion, categories, collections) {
	const { type, slug } = occasion.source;
	const found = (type === "collection" ? collections : categories)?.find((c) => c.slug === slug);
	if (!found || found.productCount === 0) return null;
	return {
		to: type === "collection" ? collectionPath(slug) : categoryPath(slug),
		count: found.productCount,
		image: type === "collection" ? found.heroImage : found.image,
	};
}

/** Shop by occasion: five lifestyle entrances, each opening an existing collection or category that has pieces in it. */
export default function Occasions() {
	const [ref, near] = useNearViewport();
	const categories = useGetCategoriesQuery(undefined, { skip: !near });
	const collections = useGetCollectionsQuery(undefined, { skip: !near });
	const failed = categories.isError && collections.isError;
	const loading = !near || categories.isLoading || collections.isLoading;
	const entries = OCCASIONS.map((o) => ({ ...o, target: resolve(o, categories.data, collections.data) })).filter(
		(o) => o.target,
	);

	return (
		<section
			ref={ref}
			aria-labelledby="home-occasions"
			className="container-page section-y"
			aria-busy={loading}
			data-testid="home-occasions"
		>
			<div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
				<div>
					<p className="eyebrow">Shop by occasion</p>
					<h2 id="home-occasions" className="mt-4 font-display text-display-sm font-medium text-balance">
						<MaskReveal>Dressed for the moment.</MaskReveal>
					</h2>
				</div>
				<Link
					to="/products"
					className="link-underline text-xs uppercase tracking-[0.14em]"
					data-testid="home-occasions-all"
				>
					Shop everything
				</Link>
			</div>

			{failed ? (
				<div className="mt-12 border-l border-sale/60 pl-4" role="status" data-testid="home-occasions-error">
					<p className="text-sm">The collections could not be loaded.</p>
					<Button
						variant="outline"
						size="sm"
						className="mt-4"
						onClick={() => {
							categories.refetch();
							collections.refetch();
						}}
					>
						Try again
					</Button>
				</div>
			) : (
				<ul className="focus-cards mt-12 grid gap-4 sm:grid-cols-2 lg:auto-rows-[minmax(15rem,auto)] lg:grid-cols-12 lg:gap-5">
					{loading
						? LAYOUT.map((layout, i) => (
								<li key={i} className={cn(layout, i === 0 && "sm:col-span-2 lg:col-span-7")}>
									<Skeleton className="size-full" />
								</li>
							))
						: entries.map((o, i) => (
								<li key={o.key} className={cn("relative", LAYOUT[i], i === 0 && "sm:col-span-2 lg:col-span-7")}>
									<Link
										to={o.target.to}
										className="group absolute inset-0 block overflow-hidden bg-[#1A1C22]"
										data-testid={`home-occasion-${o.key}`}
									>
										<OccasionPicture occasion={o} />
										<span className="absolute inset-0 bg-gradient-to-t from-[#0B0C10]/85 via-[#0B0C10]/20 to-transparent" />
										<span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-6 p-6 text-[#F3EEE4] lg:p-8">
											<span>
												<span className="block font-display text-3xl leading-tight lg:text-4xl">
													{o.title}
												</span>
												<span className="mt-2 block max-w-xs text-sm text-[#F3EEE4]/75">{o.text}</span>
											</span>
											<span className="flex shrink-0 items-center gap-2 text-2xs uppercase tracking-[0.16em]">
												{pluralize(o.target.count, "piece")}
												<ArrowRight
													aria-hidden="true"
													className="size-4 transition-transform duration-200 group-hover:translate-x-1"
												/>
											</span>
										</span>
									</Link>
								</li>
							))}
				</ul>
			)}
		</section>
	);
}

const CAPTION = "absolute right-4 top-3 z-10 text-[10px] uppercase tracking-[0.18em] text-[#F3EEE4]/60";

/** The supplied lifestyle photograph, else the catalogue's own image, else a drawn suit in the occasion's cloth. */
function OccasionPicture({ occasion }) {
	const photo = homeAsset(occasion.slot);
	const img = "absolute inset-0 size-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]";
	if (photo) {
		return (
			<picture>
				<source type="image/avif" srcSet={photo.srcSet("avif")} sizes="(min-width: 1024px) 50vw, 100vw" />
				<source type="image/webp" srcSet={photo.srcSet("webp")} sizes="(min-width: 1024px) 50vw, 100vw" />
				<img src={photo.src} alt="" loading="lazy" decoding="async" className={img} />
				<span className={CAPTION}>{ASSET_CAPTIONS[photo.kind]}</span>
			</picture>
		);
	}
	if (occasion.target.image) {
		return <img src={occasion.target.image} alt="" loading="lazy" decoding="async" className={img} />;
	}
	return (
		<span className="absolute inset-0 bg-[radial-gradient(ellipse_at_60%_30%,#3B3E47,#16171B)]">
			<DrawnSuit cloth={occasion.cloth} className="absolute bottom-0 right-[10%] h-[88%]" />
			<span className={CAPTION}>{ASSET_CAPTIONS.illustration}</span>
		</span>
	);
}
