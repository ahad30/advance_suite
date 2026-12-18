import { cn } from "@/utils/helpers";

/**
 * @typedef {object} HeroControlsProps
 * @property {import("@/content/heroSlides").HeroSlide[]} slides
 * @property {number} index
 * @property {(i: number) => void} go
 * @property {() => void} prev
 * @property {() => void} next
 * @property {boolean} autoplay
 * @property {boolean} playing
 * @property {() => void} toggle
 * @property {number} interval
 * @property {"dark" | "light"} tone
 * @property {(e: import("react").KeyboardEvent) => void} onArrow left and right arrows change the slide
 */

const pad = (n) => String(n).padStart(2, "0");

/** @param {{ d: string }} props */
const Icon = ({ d }) => (
	<svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden="true">
		<path d={d} />
	</svg>
);

/**
 * Previous and next, one progress line per slide (which fills while autoplay runs) and play or pause.
 * @param {HeroControlsProps} props
 */
export default function HeroControls({ slides, index, go, prev, next, autoplay, playing, toggle, interval, tone, onArrow }) {
	const dark = tone === "dark";
	const square = cn(
		"grid size-11 shrink-0 place-items-center border transition-colors duration-300",
		dark
			? "border-[#F3EEE4]/30 text-[#F3EEE4] hover:border-[#F3EEE4] hover:bg-[#F3EEE4] hover:text-[#0C0E14]"
			: "border-ink/25 text-ink hover:border-ink hover:bg-ink hover:text-bg",
	);

	return (
		<div className="flex items-center gap-2 sm:gap-3" data-testid="hero-controls">
			<button
				type="button"
				className={square}
				onClick={prev}
				onKeyDown={onArrow}
				aria-label="Previous slide"
				data-testid="hero-prev"
			>
				<Icon d="M15 5 8 12l7 7" />
			</button>
			<button
				type="button"
				className={square}
				onClick={next}
				onKeyDown={onArrow}
				aria-label="Next slide"
				data-testid="hero-next"
			>
				<Icon d="m9 5 7 7-7 7" />
			</button>

			<ol className="ml-2 flex min-w-0 flex-1 items-center gap-2 sm:ml-4 sm:gap-4">
				{slides.map((slide, i) => {
					const active = i === index;
					return (
						<li key={slide.key} className="min-w-0 flex-1 sm:max-w-36">
							<button
								type="button"
								onClick={() => go(i)}
								onKeyDown={onArrow}
								aria-label={`Show slide ${i + 1} of ${slides.length}: ${slide.short}`}
								aria-current={active ? "true" : undefined}
								className={cn(
									"group block w-full py-3 text-left transition-colors duration-300",
									dark ? "text-[#F3EEE4]" : "text-ink",
								)}
								data-testid={`hero-dot-${i}`}
							>
								<span
									className={cn(
										"hidden pb-2 text-[10px] uppercase tracking-[0.18em] transition-opacity duration-300 lg:block",
										active ? "opacity-100" : "opacity-45 group-hover:opacity-80",
									)}
								>
									{pad(i + 1)} · {slide.short}
								</span>
								<span
									className={cn("relative block h-px overflow-hidden", dark ? "bg-[#F3EEE4]/25" : "bg-ink/20")}
								>
									{active && (
										<span
											key={`${index}-${autoplay}`}
											className={cn(
												"absolute inset-0 origin-left",
												dark ? "bg-[#CDB98F]" : "bg-brass",
												autoplay && "animate-[hero-fill_linear_forwards] motion-reduce:animate-none",
											)}
											style={{
												animationDuration: `${interval}ms`,
												animationPlayState: playing ? "running" : "paused",
											}}
											data-testid="hero-progress"
										/>
									)}
								</span>
							</button>
						</li>
					);
				})}
			</ol>

			<button
				type="button"
				className={cn(square, "ml-1")}
				onClick={toggle}
				onKeyDown={onArrow}
				aria-label={autoplay ? "Pause slideshow" : "Play slideshow"}
				data-testid="hero-autoplay"
				data-state={autoplay ? "playing" : "paused"}
			>
				{autoplay ? <Icon d="M9 6v12M15 6v12" /> : <Icon d="M8 5.5v13l11-6.5z" />}
			</button>
		</div>
	);
}
