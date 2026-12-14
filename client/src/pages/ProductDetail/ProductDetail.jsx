import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { Link, useParams } from "react-router-dom";
import Breadcrumbs from "@/components/Breadcrumbs/Breadcrumbs";
import Button from "@/components/Button/Button";
import EmptyState from "@/components/EmptyState/EmptyState";
import Modal from "@/components/Modal/Modal";
import PriceTag from "@/components/PriceTag/PriceTag";
import ProductCard from "@/components/ProductCard/ProductCard";
import Rating from "@/components/Rating/Rating";
import ResponsiveImage from "@/components/ResponsiveImage/ResponsiveImage";
import SectionHeading from "@/components/SectionHeading/SectionHeading";
import Skeleton from "@/components/Skeleton/Skeleton";
import Tabs from "@/components/Tabs/Tabs";
import { sizeGuideFor } from "@/content/sizeGuides";
import { useGetProductQuery, useGetRelatedProductsQuery } from "@/features/Products/productsApi";
import DemoNotice from "@/Shared/DemoNotice/DemoNotice";
import { NotFound } from "@/Shared/ErrorPage/ErrorPage";
import { labelFor, FITS } from "@/utils/constants";
import { cn } from "@/utils/helpers";
import { categoryPath, fabricPath } from "@/utils/navigation";
import ProductDescription from "./ProductDescription";

const AVAILABILITY = { in_stock: "In stock", low_stock: "Only a few left", sold_out: "Sold out" };

/** @param {{ guide: import("@/content/sizeGuides").SizeGuide }} props */
function SizeGuide({ guide }) {
	return (
		<Modal
			title={guide.title}
			description="General sizing conventions; compare with a garment that fits you well."
			trigger={
				<button type="button" className="link-underline text-xs" data-testid="product-size-guide">
					Size guide
				</button>
			}
		>
			<p className="text-sm text-ink-muted">{guide.howToMeasure}</p>
			<table className="mt-6 w-full text-left text-sm">
				<thead>
					<tr className="border-b border-line">
						{guide.columns.map((c) => (
							<th key={c} scope="col" className="py-2 pr-4 font-medium">
								{c}
							</th>
						))}
					</tr>
				</thead>
				<tbody>
					{guide.rows.map((row) => (
						<tr key={row[0]} className="border-b border-line last:border-0">
							{row.map((cell, i) =>
								i === 0 ? (
									<th key={i} scope="row" className="py-2 pr-4 font-medium">
										{cell}
									</th>
								) : (
									<td key={i} className="py-2 pr-4 text-ink-muted">
										{cell}
									</td>
								),
							)}
						</tr>
					))}
				</tbody>
			</table>
		</Modal>
	);
}

function DetailSkeleton() {
	return (
		<div className="container-page grid gap-10 py-10 lg:grid-cols-12" aria-hidden="true">
			<Skeleton className="aspect-product w-full lg:col-span-7" />
			<div className="flex flex-col gap-4 lg:col-span-5">
				<Skeleton className="h-4 w-24" />
				<Skeleton className="h-10 w-3/4" />
				<Skeleton className="h-6 w-24" />
				<Skeleton className="mt-6 h-24 w-full" />
			</div>
		</div>
	);
}

/** A ready-to-wear product: gallery, price, sizes with availability, size guide, details, cloth and related pieces. */
export default function ProductDetail() {
	const { slug } = useParams();
	const { data: product, error, isLoading, refetch } = useGetProductQuery(slug);
	const related = useGetRelatedProductsQuery(slug, { skip: !product });
	//? keyed by slug so a size picked on one product is not carried to the next one opened from "related"
	const [pick, setPick] = useState({ slug, size: /** @type {string | null} */ (null) });
	const size = pick.slug === slug ? pick.size : null;

	if (isLoading) return <DetailSkeleton />;
	if (error && "status" in error && error.status === 404) return <NotFound />;
	if (!product) {
		return (
			<div className="container-page py-20">
				<EmptyState
					title="This product could not be loaded"
					message="Check your connection and try again."
					action={
						<Button variant="outline" onClick={refetch}>
							Try again
						</Button>
					}
				/>
			</div>
		);
	}

	const guide = sizeGuideFor(product.sizes.map((s) => s.size));
	const chosen = product.sizes.find((s) => s.size === size);
	const oneSize = product.sizes.length === 1 && product.sizes[0].size === "OS";
	const construction = [
		["Fit", labelFor(FITS, product.fit)],
		["Lapel", product.lapelStyle],
		["Closure", product.closure],
		["Lining", product.lining],
		["Made in", product.origin],
	].filter(([, v]) => v);

	return (
		<>
			<Helmet>
				<title>{product.seoTitle ?? `${product.title} | Advance Suite`}</title>
				{product.seoDescription && <meta name="description" content={product.seoDescription} />}
			</Helmet>
			<div className="container-page pt-8">
				<Breadcrumbs
					items={[
						{ label: "Home", to: "/" },
						{ label: "Ready to wear", to: "/products" },
						{ label: product.category.name, to: categoryPath(product.category.slug) },
						{ label: product.title },
					]}
				/>
			</div>
			<div className="container-page grid gap-10 py-8 lg:grid-cols-12 lg:gap-14 lg:py-10">
				<ul
					className="-mx-4 flex snap-x snap-mandatory gap-2 overflow-x-auto px-4 md:mx-0 md:grid md:grid-cols-2 md:overflow-visible md:px-0 lg:col-span-7"
					aria-label="Product images"
					data-testid="product-gallery"
				>
					{product.images.map((img, i) => (
						<li key={img.url} className="w-[85%] shrink-0 snap-start md:w-auto">
							<ResponsiveImage
								src={img.url}
								alt={img.alt}
								width={img.width}
								height={img.height}
								blurDataUrl={img.blurDataUrl}
								aspect="aspect-product"
								priority={i === 0}
								sizes="(min-width: 1024px) 30vw, (min-width: 768px) 50vw, 85vw"
							/>
						</li>
					))}
				</ul>

				<div className="lg:col-span-5">
					<div className="lg:sticky lg:top-28">
						<Link to={categoryPath(product.category.slug)} className="eyebrow hover:text-accent">
							{product.category.name}
						</Link>
						<h1 className="mt-3 font-display text-display-sm font-medium text-balance" data-testid="product-title">
							{product.title}
						</h1>
						<div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
							<PriceTag
								price={product.price}
								compareAtPrice={product.compareAtPrice}
								currency={product.currency}
								size="lg"
							/>
							{product.rating.count > 0 && <Rating value={product.rating.avg} count={product.rating.count} />}
						</div>
						{product.shortDescription && <p className="mt-5 text-base text-ink-muted">{product.shortDescription}</p>}
						{product.swatches.length > 0 && (
							<p className="mt-6 text-sm">
								Colour: <span className="font-medium">{product.swatches.map((s) => s.name).join(", ")}</span>
							</p>
						)}

						{!oneSize && (
							<fieldset className="mt-6" data-testid="product-sizes">
								<div className="flex items-baseline justify-between">
									<legend className="text-sm">
										Size{chosen ? <span className="font-medium">: {chosen.size}</span> : null}
									</legend>
									{guide && <SizeGuide guide={guide} />}
								</div>
								<ul className="mt-3 flex flex-wrap gap-2">
									{product.sizes.map((s) => {
										const soldOut = s.availability === "sold_out";
										return (
											<li key={s.size}>
												<button
													type="button"
													aria-pressed={size === s.size}
													aria-label={`${s.size}, ${AVAILABILITY[s.availability].toLowerCase()}`}
													onClick={() => setPick({ slug, size: s.size })}
													className={cn(
														"h-11 min-w-14 border px-3 text-sm transition-colors",
														size === s.size
															? "border-ink bg-ink text-bg"
															: "border-line hover:border-ink",
														soldOut && "text-ink-muted line-through",
													)}
													data-testid={`product-size-${s.size}`}
												>
													{s.size}
												</button>
											</li>
										);
									})}
								</ul>
							</fieldset>
						)}
						<p className="mt-4 text-sm" aria-live="polite" data-testid="product-availability">
							{chosen
								? `${chosen.size}: ${AVAILABILITY[chosen.availability]}`
								: oneSize
									? AVAILABILITY[product.availability]
									: "Choose a size to see its availability."}
						</p>

						<DemoNotice
							title="Online ordering is not open in this prototype"
							className="mt-8"
							data-testid="product-demo-notice"
						>
							The bag and checkout arrive with the retail release. Stock levels shown here are demonstration data.
						</DemoNotice>
						<div className="mt-6 border-t border-line pt-6">
							<p className="text-sm font-medium">Ordering for a team, a shop or an event?</p>
							<p className="mt-1 text-sm text-ink-muted">
								This style can be quoted in quantity, by size, in your choice of cloth.
							</p>
							<Button
								to={`/quote?product=${encodeURIComponent(product.slug)}`}
								variant="accent"
								className="mt-4"
								data-testid="product-wholesale"
							>
								Request a wholesale quote
							</Button>
						</div>
					</div>
				</div>
			</div>

			<section aria-label="Product details" className="container-page border-t border-line py-12">
				<Tabs
					label="Product details"
					className="max-w-3xl"
					items={[
						{ value: "details", label: "Details", content: <ProductDescription text={product.description ?? ""} /> },
						{
							value: "construction",
							label: "Construction",
							content: (
								<dl className="grid grid-cols-[8rem_1fr] gap-y-3 text-sm">
									{construction.map(([k, v]) => (
										<div key={k} className="contents">
											<dt className="text-ink-muted">{k}</dt>
											<dd>{v}</dd>
										</div>
									))}
								</dl>
							),
						},
						...(product.fabric
							? [
									{
										value: "cloth",
										label: "Cloth",
										content: (
											<div className="text-sm">
												<p className="font-medium">{product.fabric.name}</p>
												<p className="mt-1 text-ink-muted">
													{product.fabric.composition} · {product.fabric.weightGsm} g/m² ·{" "}
													{product.fabric.weave} · {product.fabric.mill}, {product.fabric.origin}
												</p>
												<Link
													to={fabricPath(product.fabric.slug)}
													className="link-underline mt-4 inline-block"
												>
													More about this cloth
												</Link>
											</div>
										),
									},
								]
							: []),
					]}
				/>
			</section>

			{related.data && related.data.length > 0 && (
				<section aria-labelledby="related-title" className="border-t border-line bg-surface">
					<div className="container-page section-y">
						<SectionHeading id="related-title" title="You may also like" />
						<ul
							className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6"
							data-testid="product-related"
						>
							{related.data.slice(0, 4).map((p) => (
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
