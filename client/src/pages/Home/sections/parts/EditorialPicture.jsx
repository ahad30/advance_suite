import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { ASSET_CAPTIONS, HERO_ASSET_FORMATS } from "@/content/heroAssets";
import useMediaQuery, { REDUCED_MOTION } from "@/Hooks/useMediaQuery";
import { cn } from "@/utils/helpers";

/**
 * @typedef {object} EditorialPictureProps
 * @property {import("@/content/heroAssets").ResolvedAsset | null} asset the supplied photograph, or null
 * @property {import("react").ReactNode} fallback the drawn picture shown until one is supplied
 * @property {string} sizes the layout width, as for <img sizes>
 * @property {"dark" | "light"} [tone] for the caption colour
 * @property {string} [className] sizing of the frame; the picture fills it
 * @property {string} [testId]
 * @property {boolean} [parallax] drift the picture against the scroll, for depth
 * @property {boolean} [captionTop] put the caption at the top, where a tile keeps its own title at the bottom
 */

/**
 * A framed picture for a home section: the supplied photograph, lazily loaded, or the drawn fallback.
 * Either way a caption says what it is, so generated or illustrative imagery is never passed off as a photograph.
 * @param {EditorialPictureProps} props
 */
export default function EditorialPicture({
	asset,
	fallback,
	sizes,
	tone = "light",
	className,
	testId,
	parallax = false,
	captionTop = false,
}) {
	const frame = useRef(null);
	const reduce = useMediaQuery(REDUCED_MOTION);
	const { scrollYProgress } = useScroll({ target: frame, offset: ["start end", "end start"] });
	const y = useTransform(scrollYProgress, [0, 1], ["-6%", "6%"]);
	const drift = parallax && !reduce;
	const caption = cn(
		"pointer-events-none absolute left-3 right-3 z-10 text-right text-[10px] uppercase tracking-[0.18em]",
		captionTop ? "top-2.5" : "bottom-2.5",
		asset
			? "text-[#F3EEE4]/85 [text-shadow:0_1px_3px_rgb(0_0_0/0.7)]"
			: tone === "dark"
				? "text-[#F3EEE4]/60"
				: "text-ink-muted",
	);
	return (
		<div
			ref={frame}
			className={cn("relative overflow-hidden", className)}
			data-media={asset ? "photo" : "illustration"}
			data-slot={asset?.slot}
			data-testid={testId}
		>
			<motion.div className={cn("absolute inset-0", drift && "-inset-y-[7%]")} style={drift ? { y } : undefined}>
				{asset ? (
					<picture>
						{HERO_ASSET_FORMATS.map((format) => (
							<source key={format} type={`image/${format}`} srcSet={asset.srcSet(format)} sizes={sizes} />
						))}
						<img
							src={asset.src}
							alt={asset.alt}
							width={asset.width}
							height={asset.height}
							loading="lazy"
							decoding="async"
							className="absolute inset-0 size-full object-cover"
							style={{ objectPosition: asset.focal?.desktop ?? "50% 50%" }}
						/>
					</picture>
				) : (
					<div className="absolute inset-0">{fallback}</div>
				)}
			</motion.div>
			<p className={caption}>
				{asset ? ASSET_CAPTIONS[asset.kind] : ASSET_CAPTIONS.illustration}
				{asset?.credit ? ` · ${asset.credit}` : ""}
			</p>
		</div>
	);
}
