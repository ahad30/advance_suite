import { Fragment, useEffect, useRef, useState } from "react";
import Button from "@/components/Button/Button";
import MovingBorder from "@/components/MovingBorder/MovingBorder";
import { heroAsset } from "@/content/heroAssets";
import { HERO_INTERVAL_MS, HERO_SLIDES, quoteLink, studioLink } from "@/content/heroSlides";
import useMediaQuery, { REDUCED_MOTION } from "@/Hooks/useMediaQuery";
import { cn } from "@/utils/helpers";
import HeroControls from "./hero/HeroControls";
import HeroMedia from "./hero/HeroMedia";
import { CraftDetail, RetailScene, ShowroomStage, WholesaleScene } from "./hero/HeroScenes";
import ShowroomPicker from "./hero/ShowroomPicker";
import useHeroCarousel from "./hero/useHeroCarousel";
import useShowroomFabrics from "./hero/useShowroomFabrics";

const COUNT = HERO_SLIDES.length;
const detailOverPhoto = Boolean(heroAsset("wholesaleDesktop") && heroAsset("craftDetail"));
const SURFACES = { wholesale: "bg-[#0E1424]", retail: "bg-[#131417]", studio: "bg-[#1C1B1D]" };
const SCRIMS = {
	wholesale: "from-[#0B1020]/95 via-[#0B1020]/60",
	retail: "from-[#0E0F12]/95 via-[#0E0F12]/60",
	studio: "from-[#141316]/95 via-[#141316]/60",
};
const INERT = { inert: "" };
const EASE = "ease-[cubic-bezier(0.22,1,0.36,1)]";

/** @param {{ className?: string }} props */
const Arrow = ({ className }) => (
	<svg
		viewBox="0 0 24 24"
		className={cn("size-3.5", className)}
		fill="none"
		stroke="currentColor"
		strokeWidth="1.5"
		aria-hidden="true"
	>
		<path d="M4 12h15m-5-5 5 5-5 5" />
	</svg>
);

/**
 * The opening of the home page: three slides, wholesale first, so the quotation is the first thing a buyer sees.
 * Wholesale and private label, the ready-to-wear line, then a small showroom whose chosen cloth carries into the
 * Suit Studio. Scenes are drawn locally until the photography slots in content/heroAssets.js are filled.
 * @param {{ cloth?: string, onCloth?: (slug: string) => void }} props the chosen cloth, when the page shares it with other sections
 */
export default function Hero({ cloth: sharedCloth, onCloth }) {
	const reduceMotion = useMediaQuery(REDUCED_MOTION);
	const finePointer = useMediaQuery("(pointer: fine) and (min-width: 1024px)");
	const { index, hasSeen, go, next, prev, stop, toggle, autoplay, playing, rootProps } = useHeroCarousel({
		count: COUNT,
		interval: HERO_INTERVAL_MS,
		reduceMotion,
	});
	const [ownCloth, setOwnCloth] = useState(/** @type {string | undefined} */ (undefined));
	const cloth = sharedCloth ?? ownCloth;
	const setCloth = onCloth ?? setOwnCloth;
	const [warm, setWarm] = useState(false);
	const [entered, setEntered] = useState(false);
	const swipe = useRef(/** @type {{ x: number, y: number } | null} */ (null));
	const frame = useRef(0);

	const showroom = useShowroomFabrics(hasSeen(1) || hasSeen(2));
	const chosen = showroom.fabrics.find((f) => f.slug === cloth) ?? showroom.fabrics[0];
	const active = HERO_SLIDES[index];
	const dark = active.tone === "dark";
	const parallax = finePointer && !reduceMotion;

	useEffect(() => {
		//? draw the next slide once the page is idle, so the first transition never waits on it
		const idle = window.requestIdleCallback ?? ((cb) => window.setTimeout(cb, 1200));
		const cancel = window.cancelIdleCallback ?? window.clearTimeout;
		const handle = idle(() => setWarm(true));
		return () => cancel(handle);
	}, []);

	useEffect(() => {
		//? one frame after mounting, so the first slide's slow zoom has a start to move from
		const id = requestAnimationFrame(() => setEntered(true));
		return () => cancelAnimationFrame(id);
	}, []);

	const sceneReady = (i) => i === index || hasSeen(i) || (warm && i === (index + 1) % COUNT);

	const choose = (slug) => {
		setCloth(slug);
		stop();
	};

	const onPointerMove = (/** @type {import("react").PointerEvent<HTMLElement>} */ e) => {
		if (!parallax || e.pointerType !== "mouse") return;
		const el = e.currentTarget;
		const box = el.getBoundingClientRect();
		const x = (e.clientX - box.left) / box.width - 0.5;
		const y = (e.clientY - box.top) / box.height - 0.5;
		cancelAnimationFrame(frame.current);
		frame.current = requestAnimationFrame(() => {
			el.style.setProperty("--hx", x.toFixed(3));
			el.style.setProperty("--hy", y.toFixed(3));
		});
	};

	const onPointerLeave = (/** @type {import("react").PointerEvent<HTMLElement>} */ e) => {
		rootProps.onPointerLeave();
		cancelAnimationFrame(frame.current);
		e.currentTarget.style.setProperty("--hx", "0");
		e.currentTarget.style.setProperty("--hy", "0");
	};

	const onPointerDown = (/** @type {import("react").PointerEvent} */ e) => {
		swipe.current = e.pointerType === "mouse" ? null : { x: e.clientX, y: e.clientY };
	};

	const onPointerUp = (/** @type {import("react").PointerEvent} */ e) => {
		const start = swipe.current;
		swipe.current = null;
		if (!start) return;
		const dx = e.clientX - start.x;
		const dy = e.clientY - start.y;
		if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy) * 1.3) return;
		if (dx < 0) next();
		else prev();
	};

	//? arrows work from the controls only: a focused link inside a slide would become inert and lose focus
	const onArrow = (/** @type {import("react").KeyboardEvent} */ e) => {
		if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
		e.preventDefault();
		if (e.key === "ArrowLeft") prev();
		else next();
	};

	const scrollOn = (/** @type {import("react").MouseEvent<HTMLButtonElement>} */ e) => {
		const after = e.currentTarget.closest("section")?.nextElementSibling;
		after?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
	};

	const links = (slide) =>
		slide.key === "studio" ? [studioLink(chosen?.slug), quoteLink(chosen?.slug)] : [slide.primary.to, slide.secondary.to];

	const picker = (/** @type {string} */ className) => (
		<ShowroomPicker
			fabrics={showroom.fabrics}
			selected={chosen?.slug}
			onSelect={choose}
			loading={showroom.loading}
			error={showroom.error}
			onRetry={showroom.retry}
			className={className}
			tone="dark"
		/>
	);

	const fallbackFor = (key) => {
		if (key === "wholesale") return <WholesaleScene />;
		if (key === "retail") return <RetailScene />;
		return <ShowroomStage fabric={chosen}>{picker("")}</ShowroomStage>;
	};

	return (
		<section
			aria-roledescription="carousel"
			aria-label="Advance Suite highlights"
			className={cn(
				"relative isolate flex flex-col overflow-hidden transition-colors duration-700 [touch-action:pan-y_pinch-zoom] lg:min-h-[clamp(640px,calc(100svh-9rem),960px)]",
				SURFACES[active.key],
			)}
			data-testid="home-hero"
			data-active={active.key}
			data-autoplay={autoplay ? "on" : "off"}
			data-playing={playing}
			{...rootProps}
			onPointerMove={onPointerMove}
			onPointerLeave={onPointerLeave}
			onPointerDown={onPointerDown}
			onPointerUp={onPointerUp}
			onPointerCancel={() => {
				swipe.current = null;
			}}
		>
			<div
				className="relative order-2 h-[min(118vw,580px)] sm:h-[min(60vw,560px)] lg:absolute lg:inset-0 lg:h-auto"
				data-testid="hero-scenes"
			>
				{HERO_SLIDES.map((slide, i) => {
					const on = i === index;
					return (
						<div
							key={slide.key}
							className={cn(
								"absolute inset-0 overflow-hidden motion-reduce:transition-none",
								EASE,
								//? the incoming slide wipes in over the outgoing one, which stays put until it is covered
								on
									? "visible z-[2] transition-[clip-path] duration-[1100ms] [clip-path:inset(0_0_0_0)]"
									: "invisible z-[1] transition-[clip-path,visibility] delay-[1100ms] duration-0 [clip-path:inset(0_0_0_100%)] motion-reduce:delay-0",
							)}
							data-testid={`hero-scene-${slide.key}`}
							data-active={on}
						>
							<div
								className={cn(
									"absolute inset-0 transition-transform ease-out motion-reduce:transform-none motion-reduce:transition-none",
									on && entered ? "scale-[1.07] duration-[9000ms]" : "scale-100 delay-[1100ms] duration-0",
								)}
							>
								{sceneReady(i) && (
									<HeroMedia
										desktop={slide.photo.desktop}
										mobile={slide.photo.mobile}
										priority={i === 0}
										tone={slide.tone}
										fallback={fallbackFor(slide.key)}
									/>
								)}
							</div>
							<div
								aria-hidden="true"
								className={cn(
									"absolute inset-y-0 left-0 hidden w-[62%] bg-gradient-to-r to-transparent lg:block",
									SCRIMS[slide.key],
								)}
							/>
							{slide.key === "wholesale" && detailOverPhoto && (
								<div
									className={cn(
										"hero-depth absolute bottom-[17%] right-[4%] hidden w-[10.5rem] lg:block xl:w-[12rem]",
										"transition-[opacity,translate] duration-[900ms] motion-reduce:transition-none",
										EASE,
										on ? "translate-y-0 opacity-100 delay-[700ms]" : "translate-y-6 opacity-0",
									)}
									style={/** @type {import("react").CSSProperties} */ ({ "--depth": -10 })}
								>
									<CraftDetail />
								</div>
							)}
						</div>
					);
				})}
				<div aria-hidden="true" className="hero-spotlight pointer-events-none absolute inset-0 z-[3] hidden lg:block" />
			</div>

			<div className="container-page relative z-10 order-1 pb-6 pt-10 sm:pt-14 lg:flex lg:flex-1 lg:flex-col lg:justify-center lg:pb-32 lg:pt-16">
				<div className="grid lg:max-w-[38rem] xl:max-w-[42rem]" aria-live={autoplay ? "off" : "polite"}>
					{HERO_SLIDES.map((slide, i) => {
						const on = i === index;
						const light = slide.tone === "dark";
						const Heading = i === 0 ? "h1" : "h2";
						const [primaryTo, secondaryTo] = links(slide);
						const step = (n) => ({ transitionDelay: on ? `${120 + n * 110}ms` : "0ms" });
						const rise = cn(
							"transition-[opacity,transform] motion-reduce:transform-none motion-reduce:transition-none",
							EASE,
							on ? "translate-y-0 opacity-100 duration-[900ms]" : "translate-y-3 opacity-0 duration-300",
						);
						return (
							<div
								key={slide.key}
								role="group"
								aria-roledescription="slide"
								aria-label={`${i + 1} of ${COUNT}: ${slide.short}`}
								className={cn(
									"col-start-1 row-start-1 transition-[visibility] duration-[900ms] motion-reduce:duration-0",
									on ? "visible" : "invisible",
								)}
								data-testid={`hero-slide-${slide.key}`}
								data-active={on}
								{...(on ? {} : INERT)}
							>
								<p
									className={cn("eyebrow tracking-[0.22em]", rise, light ? "text-[#CDB98F]" : "text-brass")}
									style={step(0)}
								>
									{slide.eyebrow}
								</p>
								<Heading
									id={i === 0 ? "hero-title" : undefined}
									className={cn(
										"mt-4 font-display text-[2.75rem] font-medium leading-[1.02] tracking-[-0.01em] sm:text-6xl lg:mt-6 lg:text-[clamp(3.5rem,2.2rem+2.6vw,5.5rem)]",
										light ? "text-[#F3EEE4]" : "text-ink",
									)}
								>
									{slide.title.map((line, n) => (
										<Fragment key={line}>
											{n > 0 && " "}
											<span className="block pb-[0.06em]">
												{line.split(" ").map((word, w) => (
													<Fragment key={w}>
														{w > 0 && " "}
														<span
															className={cn(
																"inline-block transition-[opacity,transform,filter] motion-reduce:transform-none motion-reduce:filter-none motion-reduce:transition-none",
																EASE,
																on
																	? "translate-y-0 opacity-100 blur-0 duration-[1000ms]"
																	: "translate-y-[0.35em] opacity-0 blur-[10px] duration-300",
															)}
															style={{
																transitionDelay: on ? `${200 + (n * 2 + w) * 90}ms` : "0ms",
															}}
														>
															{word}
														</span>
													</Fragment>
												))}
											</span>
										</Fragment>
									))}
								</Heading>
								<p
									className={cn(
										"mt-5 max-w-[30rem] text-base leading-relaxed lg:mt-7 lg:text-lg",
										rise,
										light ? "text-[#F3EEE4]/80" : "text-ink-muted",
									)}
									style={step(3)}
								>
									{slide.text}
								</p>

								{slide.key === "studio" && (
									<div className={cn("hidden lg:block", rise)} style={step(4)}>
										{picker("mt-8")}
									</div>
								)}

								<div className={cn("mt-7 flex flex-wrap gap-3 lg:mt-9", rise)} style={step(5)}>
									<MovingBorder className="w-full sm:w-auto">
										<Button
											to={primaryTo}
											variant={light ? "light" : "primary"}
											className="group relative w-full overflow-hidden lg:h-12 lg:px-8"
											data-testid={slide.primary.testId}
										>
											<span
												aria-hidden="true"
												className={cn(
													"pointer-events-none absolute inset-y-0 left-0 w-1/3 -translate-x-full -skew-x-12 bg-gradient-to-r from-transparent to-transparent motion-safe:animate-[hero-shine_5s_ease-in-out_infinite] motion-reduce:hidden",
													light ? "via-[#CDB98F]/45" : "via-white/30",
												)}
											/>
											{slide.primary.label}
											<Arrow
												className={cn(
													"transition-transform duration-300 group-hover:translate-x-1",
													EASE,
												)}
											/>
										</Button>
									</MovingBorder>
									<Button
										to={secondaryTo}
										variant={light ? "inverse" : "outline"}
										className="w-full sm:w-auto lg:h-12 lg:px-8"
										data-testid={slide.secondary.testId}
									>
										{slide.secondary.label}
									</Button>
								</div>
							</div>
						);
					})}
				</div>

				<div className="mt-8 lg:absolute lg:inset-x-10 lg:bottom-8 lg:mt-0 lg:max-w-[38rem] xl:max-w-[42rem]">
					<HeroControls
						slides={HERO_SLIDES}
						index={index}
						go={go}
						prev={prev}
						next={next}
						autoplay={autoplay}
						playing={playing}
						toggle={toggle}
						interval={HERO_INTERVAL_MS}
						tone={active.tone}
						onArrow={onArrow}
					/>
				</div>
			</div>

			<button
				type="button"
				onClick={scrollOn}
				className={cn(
					"absolute bottom-8 right-6 z-20 hidden flex-col items-center gap-3 text-[10px] uppercase tracking-[0.22em] lg:right-10 lg:flex",
					dark ? "text-[#F3EEE4]/70 hover:text-[#F3EEE4]" : "text-ink-muted hover:text-ink",
				)}
				aria-label="Scroll to the next section"
				data-testid="hero-scroll"
			>
				<span className="[writing-mode:vertical-rl]">Scroll</span>
				<span className={cn("relative block h-12 w-px overflow-hidden", dark ? "bg-[#F3EEE4]/20" : "bg-ink/15")}>
					<span
						className={cn(
							"absolute inset-x-0 top-0 h-1/2 motion-safe:animate-[hero-scroll_2.4s_ease-in-out_infinite]",
							dark ? "bg-[#CDB98F]" : "bg-brass",
						)}
					/>
				</span>
			</button>
		</section>
	);
}
