import { useState } from "react";
import { cn } from "@/utils/helpers";

/**
 * @typedef {object} ResponsiveImageProps
 * @property {string} src
 * @property {string} alt Empty string for purely decorative images
 * @property {number | null} [width] Intrinsic size; together with height it reserves space so nothing jumps
 * @property {number | null} [height]
 * @property {string | null} [blurDataUrl] A tiny blurred preview shown until the image loads
 * @property {string} [aspect] Tailwind aspect class when the box is fixed, e.g. "aspect-product"
 * @property {boolean} [priority] Above-the-fold images: load at once with high priority instead of lazily
 * @property {string} [sizes]
 * @property {string} [className] Applied to the wrapper
 * @property {string} [imgClassName]
 */

/**
 * An image that never shifts the layout: space is reserved, a blurred preview fills it, and the photo fades in.
 * `srcset` widths come with the image pipeline in milestone (h); the API serves one size today.
 * @param {ResponsiveImageProps} props
 */
export default function ResponsiveImage({
	src,
	alt,
	width,
	height,
	blurDataUrl,
	aspect,
	priority = false,
	sizes,
	className,
	imgClassName,
}) {
	const [loaded, setLoaded] = useState(false);
	//? React 18 only passes the lowercase HTML attribute through; camelCase fetchPriority arrives in React 19
	const priorityAttrs = priority ? { fetchpriority: "high" } : {};
	return (
		<span
			className={cn("block overflow-hidden bg-surface-2", aspect, className)}
			style={blurDataUrl ? { backgroundImage: `url("${blurDataUrl}")`, backgroundSize: "cover" } : undefined}
		>
			<img
				src={src}
				alt={alt}
				width={width ?? undefined}
				height={height ?? undefined}
				sizes={sizes}
				loading={priority ? "eager" : "lazy"}
				decoding="async"
				{...priorityAttrs}
				onLoad={() => setLoaded(true)}
				className={cn(
					"size-full object-cover transition-opacity duration-600 ease-out",
					loaded ? "opacity-100" : "opacity-0",
					imgClassName,
				)}
			/>
		</span>
	);
}
