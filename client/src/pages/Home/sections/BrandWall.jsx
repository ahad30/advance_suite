import { ArrowRight } from "lucide-react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { Link } from "react-router-dom";
import MovingBorder from "@/components/MovingBorder/MovingBorder";
import { DEMO_LABELS, MANIFESTO } from "@/content/homeContent";
import { LABEL_STYLES } from "@/utils/studioConfig";

/**
 * One word of the statement, brightening as the reading line passes it.
 * @param {{ word: string, range: [number, number], progress: import("motion/react").MotionValue<number> }} props
 */
function Word({ word, range, progress }) {
	const opacity = useTransform(progress, range, [0.16, 1]);
	return (
		<>
			<motion.span style={{ opacity }}>{word}</motion.span>{" "}
		</>
	);
}

/**
 * A woven or printed label with a demo brand name, as it would sit in a jacket.
 * @param {{ name: string, style: string }} props
 */
function WovenLabel({ name, style }) {
	const s = LABEL_STYLES.find((l) => l.key === style) ?? LABEL_STYLES[0];
	return (
		<li
			className="relative flex h-20 w-56 shrink-0 flex-col items-center justify-center px-6 shadow-[0_10px_24px_-14px_rgb(0_0_0/0.8)] sm:h-24 sm:w-64"
			style={{
				backgroundColor: s.background,
				color: s.ink,
				backgroundImage:
					s.kind === "woven"
						? "repeating-linear-gradient(90deg, rgb(255 255 255 / 0.05) 0 1px, transparent 1px 3px), repeating-linear-gradient(0deg, rgb(0 0 0 / 0.07) 0 1px, transparent 1px 3px)"
						: "linear-gradient(115deg, rgb(255 255 255 / 0.5), transparent 45%)",
			}}
		>
			<span className="absolute inset-y-0 left-2 border-l border-dashed opacity-40" style={{ borderColor: s.ink }} />
			<span className="absolute inset-y-0 right-2 border-l border-dashed opacity-40" style={{ borderColor: s.ink }} />
			<span className="truncate font-display text-xl tracking-wide sm:text-2xl">{name}</span>
			<span className="mt-1 text-[8px] uppercase tracking-[0.35em] opacity-70">
				{s.kind === "woven" ? "Woven" : "Printed satin"}
			</span>
		</li>
	);
}

/** The brand section: a statement that lights up as it is read, over a running wall of illustrative labels. */
export default function BrandWall() {
	const ref = useRef(/** @type {HTMLElement | null} */ (null));
	const reduce = useReducedMotion();
	const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "center 0.45"] });
	const words = MANIFESTO.split(" ");
	const half = Math.ceil(DEMO_LABELS.length / 2);
	const rows = [DEMO_LABELS.slice(0, half), DEMO_LABELS.slice(half)];

	return (
		<section
			ref={ref}
			aria-labelledby="home-brand"
			className="relative isolate overflow-hidden border-y border-[#CDB98F]/15 bg-[#0E1424] py-20 text-[#F3EEE4] lg:py-32"
			data-testid="home-brand"
		>
			<div
				aria-hidden="true"
				className="absolute -right-24 -top-24 -z-10 size-[32rem] rounded-full bg-[radial-gradient(circle,rgb(205_185_143/0.18),transparent_65%)]"
			/>
			<div className="container-page">
				<p className="text-2xs uppercase tracking-[0.2em] text-[#CDB98F]">Your brand</p>
				<h2 id="home-brand" className="sr-only">
					Your brand, woven in
				</h2>
				<p
					className="mt-6 max-w-5xl font-display text-[clamp(2rem,1.3rem+3vw,4.25rem)] font-medium leading-[1.08] text-balance"
					data-testid="home-brand-statement"
				>
					{reduce
						? MANIFESTO
						: words.map((w, i) => (
								<Word
									key={i}
									word={w}
									progress={scrollYProgress}
									range={[i / words.length, (i + 1) / words.length]}
								/>
							))}
				</p>
			</div>

			<div className="mt-16 space-y-5 lg:mt-24" aria-hidden="true" data-testid="home-brand-labels">
				{rows.map((row, r) => (
					<div key={r} className="group/marquee overflow-hidden">
						<ul
							className="marquee-track flex w-max gap-5 pr-5"
							data-reverse={r === 1 || undefined}
							style={{ "--marquee-duration": "60s" }}
						>
							{[...row, ...row, ...row, ...row].map((l, i) => (
								<WovenLabel key={`${l.name}-${i}`} {...l} />
							))}
						</ul>
					</div>
				))}
			</div>

			<div className="container-page mt-14 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
				<p className="max-w-md text-xs text-[#F3EEE4]/55">
					Fictional demo labels, made up to show the label styles on offer. None of them is a client.
				</p>
				<MovingBorder className="self-start">
					<Link
						to="/private-label"
						className="group inline-flex items-center gap-4 bg-[#0E1424] px-6 py-4 font-display text-2xl text-[#F3EEE4] transition-colors hover:bg-[#CDB98F] hover:text-[#0E1424]"
						data-testid="home-brand-cta"
					>
						Your label next
						<ArrowRight aria-hidden="true" className="size-5 transition-transform group-hover:translate-x-1" />
					</Link>
				</MovingBorder>
			</div>
		</section>
	);
}
