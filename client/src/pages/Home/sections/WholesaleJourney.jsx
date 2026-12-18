import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import Button from "@/components/Button/Button";
import MaskReveal from "@/components/MaskReveal/MaskReveal";
import { WHOLESALE_JOURNEY } from "@/content/homeContent";
import { ILLUSTRATIVE_NOTE } from "@/content/wholesale";
import { cn } from "@/utils/helpers";

/**
 * The wholesale journey as a scroll timeline: a line runs down the stages and a brass beam fills it as the visitor reads.
 * Stages the prototype already runs link to it; the rest are marked as upcoming, with no control that leads nowhere.
 */
export default function WholesaleJourney() {
	const track = useRef(/** @type {HTMLOListElement | null} */ (null));
	const reduce = useReducedMotion();
	const { scrollYProgress } = useScroll({ target: track, offset: ["start 70%", "end 55%"] });
	const fill = useTransform(scrollYProgress, [0, 1], [0, 1]);
	const glow = useTransform(scrollYProgress, [0, 0.08], [0, 1]);

	return (
		<section
			aria-labelledby="home-wholesale-journey"
			className="overflow-hidden bg-night text-[#F3EEE4] section-y"
			data-testid="home-wholesale-journey"
		>
			<div className="container-page">
				<div className="grid gap-6 lg:grid-cols-12 lg:items-end">
					<div className="lg:col-span-7">
						<p className="text-2xs uppercase tracking-[0.2em] text-[#CDB98F]">Your wholesale journey</p>
						<h2 id="home-wholesale-journey" className="mt-4 font-display text-display-sm font-medium text-balance">
							<MaskReveal>From first idea to finished order, in the open.</MaskReveal>
						</h2>
					</div>
					<p className="text-sm opacity-70 lg:col-span-4 lg:col-start-9">
						Three stages work in this prototype today. The rest arrive with the owner dashboard and production
						tracking.
					</p>
				</div>

				<ol ref={track} className="relative mt-14 lg:mt-20" data-testid="home-journey-stages">
					<span
						aria-hidden="true"
						className="absolute bottom-0 left-[1.15rem] top-0 w-px bg-gradient-to-b from-transparent via-white/20 to-transparent lg:left-[2.15rem]"
					>
						<motion.span
							className="absolute inset-x-0 top-0 h-full origin-top rounded-full bg-gradient-to-b from-transparent via-[#CDB98F] to-[#F3EEE4] shadow-[0_0_14px_rgba(205,185,143,0.55)] [width:2px] [margin-left:-0.5px]"
							style={reduce ? undefined : { scaleY: fill, opacity: glow }}
							data-testid="home-journey-beam"
						/>
					</span>

					{WHOLESALE_JOURNEY.map((s, i) => (
						<li
							key={s.key}
							className="relative grid grid-cols-[2.3rem_minmax(0,1fr)] gap-x-6 pb-14 last:pb-0 lg:grid-cols-[22rem_minmax(0,1fr)] lg:gap-x-10 lg:pb-28 xl:grid-cols-[26rem_minmax(0,1fr)]"
							data-testid={`home-journey-stage-${s.key}`}
							data-available={s.available}
						>
							{/* on phones the wrapper dissolves so the number and title sit in the grid beside the text */}
							<div className="contents lg:sticky lg:top-32 lg:z-10 lg:flex lg:items-start lg:gap-8 lg:self-start">
								<span
									aria-hidden="true"
									className="relative z-10 row-span-2 grid size-[2.3rem] shrink-0 place-items-center self-start rounded-full bg-night lg:size-[4.3rem]"
								>
									<span
										className={cn(
											"grid size-6 place-items-center rounded-full border text-[10px] tabular-nums lg:size-9 lg:text-xs",
											s.available
												? "border-[#CDB98F] bg-[#CDB98F] text-[#0E1424]"
												: "border-dashed border-white/40 text-[#F3EEE4]/60",
										)}
									>
										{String(i + 1).padStart(2, "0")}
									</span>
								</span>
								<h3
									className={cn(
										"pt-0.5 font-display text-2xl leading-tight lg:pt-3 lg:text-4xl lg:leading-[1.05] xl:text-5xl",
										s.available ? "text-[#F3EEE4]" : "text-[#F3EEE4]/55",
									)}
								>
									{s.title}
								</h3>
							</div>

							<div className="col-start-2 min-w-0 lg:row-start-1 lg:max-w-xl lg:pt-5">
								<p
									className={cn(
										"mt-3 inline-flex items-center gap-2 text-2xs uppercase tracking-[0.18em] lg:mt-0",
										s.available ? "text-[#CDB98F]" : "text-[#F3EEE4]/55",
									)}
								>
									<span
										aria-hidden="true"
										className={cn(
											"size-1.5 rounded-full",
											s.available ? "bg-[#CDB98F]" : "border border-[#F3EEE4]/55",
										)}
									/>
									{s.available ? "Available now" : "Upcoming"}
								</p>
								<p className="mt-4 text-base leading-relaxed opacity-80 lg:text-lg">{s.text}</p>
								{s.available ? (
									<Button
										to={s.cta.to}
										variant="light"
										className="mt-7"
										data-testid={`home-journey-cta-${s.key}`}
									>
										{s.cta.label}
									</Button>
								) : (
									<p
										className="mt-6 border-l border-[#CDB98F]/50 pl-4 text-sm text-[#F3EEE4]/70"
										data-testid={`home-journey-upcoming-${s.key}`}
									>
										{s.upcoming}
									</p>
								)}
							</div>
						</li>
					))}
				</ol>
				<p className="mt-14 text-xs opacity-55">{ILLUSTRATIVE_NOTE}</p>
			</div>
		</section>
	);
}
