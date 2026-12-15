import { ASSET_CAPTIONS, HERO_ASSET_FORMATS } from "@/content/heroAssets";
import { cn } from "@/utils/helpers";

/**
 * @typedef {object} EditorialPictureProps
 * @property {import("@/content/heroAssets").ResolvedAsset | null} asset the supplied photograph, or null
 * @property {import("react").ReactNode} fallback the drawn picture shown until one is supplied
 * @property {string} sizes the layout width, as for <img sizes>
 * @property {"dark" | "light"} [tone] for the caption colour
 * @property {string} [className] sizing of the frame; the picture fills it
 * @property {string} [testId]
 */

/**
 * A framed picture for a home section: the supplied photograph, lazily loaded, or the drawn fallback.
 * Either way a caption says what it is, so generated or illustrative imagery is never passed off as a photograph.
 * @param {EditorialPictureProps} props
 */
export default function EditorialPicture({ asset, fallback, sizes, tone = "light", className, testId }) {
	const caption = cn(
		"pointer-events-none absolute bottom-2.5 left-3 right-3 z-10 text-right text-[10px] uppercase tracking-[0.18em]",
		asset
			? "text-[#F3EEE4]/85 [text-shadow:0_1px_3px_rgb(0_0_0/0.7)]"
			: tone === "dark"
				? "text-[#F3EEE4]/60"
				: "text-ink-muted",
	);
	return (
		<div
			className={cn("relative overflow-hidden", className)}
			data-media={asset ? "photo" : "illustration"}
			data-slot={asset?.slot}
			data-testid={testId}
		>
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
			<p className={caption}>
				{asset ? ASSET_CAPTIONS[asset.kind] : ASSET_CAPTIONS.illustration}
				{asset?.credit ? ` · ${asset.credit}` : ""}
			</p>
		</div>
	);
}
