import { useRef, useState } from "react";
import Button from "@/components/Button/Button";
import MaskReveal from "@/components/MaskReveal/MaskReveal";
import { ASSET_CAPTIONS, HERO_ASSET_FORMATS } from "@/content/heroAssets";
import { homeAsset } from "@/content/homeAssets";
import { cn } from "@/utils/helpers";

const START = 50;

/** @param {{ asset: import("@/content/heroAssets").ResolvedAsset, sizes: string }} props */
function Layer({ asset, sizes }) {
	return (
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
				draggable={false}
				className="absolute inset-0 size-full object-cover"
			/>
		</picture>
	);
}

/**
 * "From fabric to lifestyle": one photograph shown two ways, a close crop of the jacket's cloth and the suit as worn,
 * with a handle to drag between them. Hidden until both slots in homeAssets.js are filled.
 */
export default function ClothReveal() {
	const cloth = homeAsset("lifestyleCloth");
	const worn = homeAsset("lifestyleWorn");
	const [pos, setPos] = useState(START);
	const frame = useRef(/** @type {HTMLDivElement | null} */ (null));
	const dragging = useRef(false);

	if (!cloth || !worn) return null;

	const follow = (/** @type {number} */ clientX) => {
		const box = frame.current?.getBoundingClientRect();
		if (!box?.width) return;
		setPos(Math.round(Math.min(100, Math.max(0, ((clientX - box.left) / box.width) * 100))));
	};
	const sizes = "(min-width: 1024px) 40vw, 100vw";

	return (
		<section aria-labelledby="home-cloth-reveal" className="container-page section-y" data-testid="home-cloth-reveal">
			<div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-16">
				<div className="lg:col-span-5">
					<p className="eyebrow">From fabric to lifestyle</p>
					<h2 id="home-cloth-reveal" className="mt-4 font-display text-display-sm font-medium text-balance">
						<MaskReveal>From the cloth to the man who wears it.</MaskReveal>
					</h2>
					<p className="mt-4 max-w-md text-base text-ink-muted">
						Drag across the picture. Up close, a blue windowpane check shows its twill weave and pale overcheck; from
						a step back it becomes a three-piece suit.
					</p>
					<div className="mt-8 flex flex-wrap gap-3">
						<Button to="/fabrics" variant="primary" data-testid="home-cloth-reveal-fabrics">
							Explore the fabric library
						</Button>
						<Button to="/suit-studio" variant="outline" data-testid="home-cloth-reveal-studio">
							Design a suit in the Studio
						</Button>
					</div>
					<p className="mt-6 max-w-md text-xs text-ink-muted">
						Both sides come from the same photograph: the left is a close crop of the jacket. Styling inspiration, not
						a cloth from the catalogue.
					</p>
				</div>

				<div className="lg:col-span-7 lg:flex lg:justify-center">
					<div
						ref={frame}
						className="group relative aspect-[4/5] w-full cursor-ew-resize touch-pan-y select-none overflow-hidden bg-surface-2 outline-none has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brass has-[:focus-visible]:ring-offset-4 lg:max-w-[36rem]"
						data-testid="home-cloth-reveal-frame"
						data-position={pos}
						onPointerDown={(e) => {
							dragging.current = true;
							e.currentTarget.setPointerCapture?.(e.pointerId);
							follow(e.clientX);
						}}
						onPointerMove={(e) => dragging.current && follow(e.clientX)}
						onPointerUp={() => {
							dragging.current = false;
						}}
						onPointerCancel={() => {
							dragging.current = false;
						}}
					>
						<Layer asset={worn} sizes={sizes} />
						<div
							className="absolute inset-0"
							style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
							data-testid="home-cloth-reveal-cloth"
						>
							<Layer asset={cloth} sizes={sizes} />
						</div>

						<span
							className={cn(
								"pointer-events-none absolute left-3 top-3 bg-[#0B1020]/70 px-2.5 py-1 text-[11px] uppercase tracking-[0.18em] text-[#F3EEE4] transition-opacity",
								pos < 12 && "opacity-0",
							)}
						>
							The cloth
						</span>
						<span
							className={cn(
								"pointer-events-none absolute right-3 top-3 bg-[#0B1020]/70 px-2.5 py-1 text-[11px] uppercase tracking-[0.18em] text-[#F3EEE4] transition-opacity",
								pos > 88 && "opacity-0",
							)}
						>
							As worn
						</span>

						<div
							aria-hidden="true"
							className="pointer-events-none absolute inset-y-0 w-px -translate-x-1/2 bg-[#F3EEE4] shadow-[0_0_12px_rgba(0,0,0,0.45)]"
							style={{ left: `${pos}%` }}
						>
							<span className="absolute left-1/2 top-1/2 flex size-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#F3EEE4] bg-[#0B1020]/80 text-[#F3EEE4] transition-transform duration-300 group-active:scale-110">
								<svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.5">
									<path d="m9 7-5 5 5 5M15 7l5 5-5 5" />
								</svg>
							</span>
						</div>

						<label className="sr-only" htmlFor="home-cloth-reveal-range">
							Show more of the cloth or more of the suit
						</label>
						<input
							id="home-cloth-reveal-range"
							type="range"
							min={0}
							max={100}
							step={1}
							value={pos}
							onChange={(e) => setPos(Number(e.target.value))}
							aria-valuetext={`${pos}% cloth close-up`}
							className="sr-only"
							data-testid="home-cloth-reveal-slider"
						/>

						<p className="pointer-events-none absolute bottom-2.5 left-3 right-3 text-right text-[10px] uppercase tracking-[0.18em] text-[#F3EEE4]/85 [text-shadow:0_1px_3px_rgb(0_0_0/0.7)]">
							{ASSET_CAPTIONS[worn.kind]}
							{worn.credit ? ` · ${worn.credit}` : ""}
						</p>
					</div>
				</div>
			</div>
		</section>
	);
}
