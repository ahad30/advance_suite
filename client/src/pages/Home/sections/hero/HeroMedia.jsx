import { ASSET_CAPTIONS, HERO_ASSET_FORMATS, heroAsset } from "@/content/heroAssets";
import { cn } from "@/utils/helpers";

//? React 18 only passes the lowercase attribute through, as in ResponsiveImage
const HIGH_PRIORITY = { fetchpriority: "high" };

/**
 * @typedef {object} HeroMediaProps
 * @property {string} [desktop] slot in heroAssets.js for the wide layout
 * @property {string} [mobile] slot for the stacked layout
 * @property {boolean} [priority] the first slide's image: fetched eagerly and early
 * @property {"dark" | "light"} tone for the caption colour
 * @property {import("react").ReactNode} fallback the drawn scene, shown while no image is supplied
 * @property {Record<string, string>} [supplied] for tests
 */

/**
 * A slide's picture: supplied photography or imagery when its slot is filled, otherwise the drawn scene.
 * Either way it carries a caption saying what it is.
 * @param {HeroMediaProps} props
 */
export default function HeroMedia({ desktop, mobile, priority = false, tone, fallback, supplied }) {
	const wide = desktop ? heroAsset(desktop, supplied) : null;
	const narrow = mobile ? heroAsset(mobile, supplied) : null;
	const main = wide ?? narrow;
	const caption = cn(
		"absolute bottom-3 left-4 right-4 z-10 text-right text-[10px] uppercase tracking-[0.18em] lg:bottom-6 lg:left-auto lg:right-20",
		main
			? "text-[#F3EEE4]/85 [text-shadow:0_1px_3px_rgb(0_0_0/0.7)]"
			: tone === "dark"
				? "text-[#F3EEE4]/55"
				: "text-ink-muted",
	);

	if (!main) {
		return (
			<div className="absolute inset-0" data-media="illustration">
				{fallback}
				<p className={caption}>{ASSET_CAPTIONS.illustration}</p>
			</div>
		);
	}

	const focal = {
		"--focal-m": (narrow ?? main).focal?.mobile ?? "50% 50%",
		"--focal-d": main.focal?.desktop ?? "50% 50%",
	};
	return (
		<div className="absolute inset-0" data-media="photo" data-slot={main.slot}>
			{/* the photo bleeds past the frame so the pointer parallax never shows its edge */}
			<picture
				className="hero-depth absolute -inset-[3%] block"
				style={/** @type {import("react").CSSProperties} */ ({ "--depth": 18 })}
			>
				{wide &&
					narrow &&
					HERO_ASSET_FORMATS.map((format) => (
						<source
							key={`m-${format}`}
							media="(max-width: 1023px)"
							type={`image/${format}`}
							srcSet={narrow.srcSet(format)}
							sizes="100vw"
						/>
					))}
				{HERO_ASSET_FORMATS.map((format) => (
					<source key={format} type={`image/${format}`} srcSet={main.srcSet(format)} sizes="100vw" />
				))}
				<img
					src={main.src}
					alt={main.alt}
					width={main.width}
					height={main.height}
					loading={priority ? "eager" : "lazy"}
					decoding="async"
					{...(priority ? HIGH_PRIORITY : {})}
					className="absolute inset-0 h-full w-full object-cover [object-position:var(--focal-m)] lg:[object-position:var(--focal-d)]"
					style={/** @type {import("react").CSSProperties} */ (focal)}
				/>
			</picture>
			<p className={caption}>
				{ASSET_CAPTIONS[main.kind]}
				{main.credit ? ` · ${main.credit}` : ""}
			</p>
		</div>
	);
}
