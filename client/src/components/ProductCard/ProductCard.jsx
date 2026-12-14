import { Link } from "react-router-dom";
import Badge from "@/components/Badge/Badge";
import PriceTag from "@/components/PriceTag/PriceTag";
import ResponsiveImage from "@/components/ResponsiveImage/ResponsiveImage";
import { productPath } from "@/utils/navigation";

/**
 * A product in a grid: front image (back image on hover), badges, title, swatches and price.
 * @param {{ product: import("@/features/Products/productsApi").ProductSummary, priority?: boolean }} props
 */
export default function ProductCard({ product, priority = false }) {
	const [front, back] = product.images;
	const soldOut = product.availability === "sold_out";
	return (
		<article className="group relative" data-testid={`product-card-${product.slug}`}>
			<div className="relative overflow-hidden bg-surface">
				{front ? (
					<ResponsiveImage
						src={front.url}
						alt={front.alt}
						width={front.width}
						height={front.height}
						blurDataUrl={front.blurDataUrl}
						aspect="aspect-product"
						priority={priority}
						sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
					/>
				) : (
					<span className="block aspect-product" />
				)}
				{back && (
					<ResponsiveImage
						src={back.url}
						alt=""
						aspect="aspect-product"
						sizes="(min-width: 1024px) 25vw, 33vw"
						className="absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
					/>
				)}
				<div className="absolute left-3 top-3 flex flex-col items-start gap-1.5">
					{soldOut && <Badge tone="sold_out">Sold out</Badge>}
					{!soldOut && product.isOnSale && <Badge tone="sale">Sale</Badge>}
					{!soldOut && product.isNew && <Badge tone="new">New</Badge>}
				</div>
			</div>
			<div className="mt-4 flex flex-col gap-1.5">
				<p className="text-2xs uppercase tracking-[0.12em] text-ink-muted">{product.category.name}</p>
				<h3 className="text-sm font-medium">
					<Link to={productPath(product.slug)} className="after:absolute after:inset-0">
						{product.title}
					</Link>
				</h3>
				{product.swatches.length > 1 && (
					<ul className="flex gap-1.5" aria-label={`${product.swatches.length} colours`}>
						{product.swatches.map((s) => (
							<li
								key={s.name}
								className="size-3 rounded-full border border-line"
								style={{ backgroundColor: s.hex }}
								title={s.name}
							/>
						))}
					</ul>
				)}
				<PriceTag price={product.price} compareAtPrice={product.compareAtPrice} currency={product.currency} size="sm" />
			</div>
		</article>
	);
}
