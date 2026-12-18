import { ArrowRight } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import MaskReveal from "@/components/MaskReveal/MaskReveal";
import Skeleton from "@/components/Skeleton/Skeleton";
import { homeAsset } from "@/content/homeAssets";
import { LOOK } from "@/content/homeContent";
import { useGetProductsBySlugQuery } from "@/features/Products/productsApi";
import useNearViewport from "@/Hooks/useNearViewport";
import { formatMoney } from "@/utils/formatters";
import { cn } from "@/utils/helpers";
import { productPath } from "@/utils/navigation";
import DrawnSuit from "./parts/DrawnSuit";
import EditorialPicture from "./parts/EditorialPicture";

const SLUGS = LOOK.pieces.map((p) => p.slug);

/**
 * Shop the look: one styled outfit with a hotspot on each catalogue piece, and the same pieces as a list for touch,
 * keyboard and screen-reader use. Prices, names and links come from the catalogue.
 */
export default function ShopTheLook() {
	const [ref, near] = useNearViewport();
	const { data, isLoading, isError, refetch } = useGetProductsBySlugQuery(SLUGS, { skip: !near });
	const [active, setActive] = useState(SLUGS[0]);

	const photo = homeAsset("look");
	const spots = photo ? LOOK.photoSpots : Object.fromEntries(LOOK.pieces.map((p) => [p.slug, p.spot]));
	const inspiration = Boolean(photo) && !LOOK.photoMatchesCatalogue;
	const pieces = LOOK.pieces
		.map((piece, i) => ({ ...piece, product: data?.[i] ?? null, spot: spots?.[piece.slug] ?? null }))
		.filter((p) => p.product);
	const current = pieces.find((p) => p.slug === active) ?? pieces[0];

	return (
		<section
			ref={ref}
			aria-labelledby="home-look"
			className="overflow-hidden bg-bg section-y"
			data-testid="home-look"
			aria-busy={!near || isLoading}
		>
			<div className="container-page grid gap-12 lg:grid-cols-12 lg:gap-16">
				<div className="lg:col-span-6 xl:col-span-7">
					<div className="relative mx-auto max-w-xl lg:max-w-none">
						<EditorialPicture
							asset={photo}
							sizes="(min-width: 1024px) 50vw, 100vw"
							className="aspect-[5/5.4] bg-[#1F1D1B]"
							testId="home-look-picture"
							fallback={
								<div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_25%,#4A443B_0%,#1C1B1A_70%)]">
									<span aria-hidden="true" className="absolute inset-y-0 left-[12%] w-px bg-[#CDB98F]/25" />
									<span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[16%] bg-[#2C2925]" />
									<DrawnSuit cloth="navy" className="absolute bottom-[5%] left-1/2 h-[90%] -translate-x-1/2" />
								</div>
							}
						/>
						{pieces.map(
							(p) =>
								p.spot && (
									<button
										key={p.slug}
										type="button"
										onClick={() => setActive(p.slug)}
										aria-pressed={p.slug === current?.slug}
										aria-label={`${p.part}: ${p.product.title}`}
										className="group absolute z-10 grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
										style={{ left: `${p.spot.x}%`, top: `${p.spot.y}%` }}
										data-testid={`home-look-spot-${p.slug}`}
									>
										<span
											aria-hidden="true"
											className={cn(
												"absolute size-7 rounded-full border border-[#F6F1E7]/80 motion-safe:animate-[look-pulse_2.4s_ease-out_infinite]",
												p.slug === current?.slug && "border-brass",
											)}
										/>
										<span
											aria-hidden="true"
											className={cn(
												"relative size-3.5 rounded-full shadow-[0_1px_6px_rgba(0,0,0,0.35)] transition-transform duration-200 group-hover:scale-125",
												p.slug === current?.slug ? "bg-brass" : "bg-[#F6F1E7]",
											)}
										/>
									</button>
								),
						)}
					</div>
				</div>

				<div className="flex flex-col lg:col-span-6 xl:col-span-5">
					<p className="eyebrow">Shop the look</p>
					<h2 id="home-look" className="mt-4 font-display text-display-sm font-medium text-balance">
						<MaskReveal>{LOOK.name}</MaskReveal>
					</h2>
					<p className="mt-4 max-w-md text-base text-ink-muted">
						{inspiration
							? "Styling inspiration, with the closest pieces from the catalogue."
							: "Every piece in the picture is in the catalogue. Choose a point on the outfit, or a piece from the list."}
					</p>

					{isError ? (
						<div className="mt-10 border-l border-sale/60 pl-4 text-sm" role="status" data-testid="home-look-error">
							<p>The pieces could not be loaded.</p>
							<button
								type="button"
								onClick={refetch}
								className="link-underline mt-2 text-xs uppercase tracking-[0.14em]"
							>
								Try again
							</button>
						</div>
					) : !current ? (
						<div className="mt-10 flex gap-5" aria-hidden="true">
							<Skeleton className="aspect-[4/5] w-28" />
							<div className="flex-1">
								<Skeleton className="h-6 w-48" />
								<Skeleton className="mt-3 h-4 w-32" />
							</div>
						</div>
					) : (
						<>
							<div
								className="mt-10 flex gap-5 border-y border-line py-6"
								aria-live="polite"
								data-testid="home-look-detail"
								data-slug={current.slug}
							>
								{current.product.images?.[0] && (
									<img
										src={current.product.images[0].url}
										alt=""
										width={current.product.images[0].width}
										height={current.product.images[0].height}
										loading="lazy"
										decoding="async"
										className="aspect-[4/5] w-24 shrink-0 bg-surface-2 object-cover sm:w-28"
									/>
								)}
								<div className="flex min-w-0 flex-col">
									<p className="text-2xs uppercase tracking-[0.18em] text-ink-muted">{current.part}</p>
									<p className="mt-1 font-display text-2xl leading-tight">{current.product.title}</p>
									{current.product.fabric && (
										<p className="mt-1 text-xs text-ink-muted">
											{current.product.fabric.name} · {current.product.fabric.composition}
										</p>
									)}
									<p className="mt-2 text-sm font-medium" data-testid="home-look-price">
										{formatMoney(current.product.price, current.product.currency)}
									</p>
									<Link
										to={productPath(current.slug)}
										className="link-underline mt-auto inline-flex items-center gap-2 pt-3 text-xs uppercase tracking-[0.14em]"
										data-testid="home-look-link"
									>
										View the piece <ArrowRight aria-hidden="true" className="size-3.5" />
									</Link>
								</div>
							</div>

							<ol className="mt-6 flex flex-col" data-testid="home-look-list">
								{pieces.map((p, i) => (
									<li key={p.slug}>
										<button
											type="button"
											onClick={() => setActive(p.slug)}
											aria-pressed={p.slug === current.slug}
											className={cn(
												"flex min-h-11 w-full items-baseline gap-4 py-2.5 text-left text-sm transition-colors duration-150",
												p.slug === current.slug ? "text-ink" : "text-ink-muted hover:text-ink",
											)}
											data-testid={`home-look-item-${p.slug}`}
										>
											<span className="w-6 shrink-0 font-display text-base text-brass">
												{String(i + 1).padStart(2, "0")}
											</span>
											<span className="flex-1">
												{p.product.title}
												{!p.spot && (
													<span className="ml-2 text-2xs uppercase tracking-[0.14em]">
														· styled with
													</span>
												)}
											</span>
											<span className="shrink-0 tabular-nums">
												{formatMoney(p.product.price, p.product.currency)}
											</span>
										</button>
									</li>
								))}
							</ol>
						</>
					)}
				</div>
			</div>
		</section>
	);
}
