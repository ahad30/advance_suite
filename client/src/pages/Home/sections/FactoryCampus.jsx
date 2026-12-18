import { motion, useMotionTemplate, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import MaskReveal from "@/components/MaskReveal/MaskReveal";
import Reveal from "@/components/Reveal/Reveal";
import { homeAsset } from "@/content/homeAssets";
import { FACTORY } from "@/content/homeContent";
import useMediaQuery, { REDUCED_MOTION } from "@/Hooks/useMediaQuery";
import { cn } from "@/utils/helpers";
import EditorialPicture from "./parts/EditorialPicture";

const glass =
	"border border-white/15 bg-[linear-gradient(135deg,rgb(255_255_255/0.12),rgb(255_255_255/0.03))] shadow-[0_30px_80px_-30px_rgb(0_0_0/0.9),inset_0_1px_0_rgb(255_255_255/0.18)] backdrop-blur-xl backdrop-saturate-150";

/**
 * Factory and campus, as a demo of the section the owner's own photographs will fill: a full-bleed workroom photograph
 * that opens out from a framed card as it scrolls in, under a frosted-glass panel; three moments from the floor that
 * widen under the pointer; and the campus from the air. Every image is licensed stock and captioned as such.
 */
export default function FactoryCampus() {
	const reduce = useMediaQuery(REDUCED_MOTION);
	const banner = useRef(null);
	const { scrollYProgress } = useScroll({ target: banner, offset: ["start end", "start 15%"] });
	const inset = useTransform(scrollYProgress, [0, 1], [7, 0]);
	const radius = useTransform(scrollYProgress, [0, 1], [32, 0]);
	const clipPath = useMotionTemplate`inset(${inset}% ${inset}% 0% ${inset}% round ${radius}px)`;
	const scale = useTransform(scrollYProgress, [0, 1], [1.2, 1]);

	return (
		<section
			aria-labelledby="home-factory"
			className="relative overflow-hidden bg-bg pb-20 lg:pb-28"
			data-testid="home-factory"
		>
			<div ref={banner} className="relative h-[88svh] min-h-[36rem] max-h-[60rem]">
				<motion.div
					className="absolute inset-0 overflow-hidden"
					style={reduce ? undefined : { clipPath }}
					data-testid="home-factory-banner"
				>
					<motion.div className="absolute inset-0" style={reduce ? undefined : { scale }}>
						<EditorialPicture
							asset={homeAsset(FACTORY.floor)}
							sizes="100vw"
							tone="dark"
							className="size-full"
							fallback={<div className="absolute inset-0 bg-[#1C1B1D]" />}
						/>
					</motion.div>
					<span
						aria-hidden="true"
						className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgb(12_14_20/0.95)_0%,rgb(12_14_20/0.35)_45%,rgb(12_14_20/0.55)_100%)]"
					/>
				</motion.div>

				<div className="container-page relative flex h-full items-end pb-10 lg:pb-16">
					<Reveal className={cn("max-w-xl rounded-2xl p-6 text-[#F3EEE4] sm:p-8 lg:p-10", glass)}>
						<p className="text-2xs uppercase tracking-[0.22em] text-[#CDB98F]">{FACTORY.eyebrow}</p>
						<h2
							id="home-factory"
							className="mt-4 font-display text-display-sm font-medium leading-[1.04] text-balance"
						>
							<MaskReveal>{FACTORY.title}</MaskReveal>
						</h2>
						<p className="mt-4 text-base leading-relaxed text-[#F3EEE4]/80">{FACTORY.text}</p>
						<p
							role="note"
							className="mt-6 border-l border-[#CDB98F]/60 pl-3 text-xs leading-relaxed text-[#F3EEE4]/65"
							data-testid="home-factory-note"
						>
							{FACTORY.note}
						</p>
					</Reveal>
				</div>
			</div>

			<ul
				className="container-page mt-6 flex flex-col gap-3 md:h-[30rem] md:flex-row lg:mt-8"
				aria-label="On the floor"
				data-testid="home-factory-moments"
			>
				{FACTORY.moments.map((m, i) => (
					<li
						key={m.slot}
						className="group relative h-[24rem] overflow-hidden rounded-xl md:h-auto md:flex-1 md:transition-[flex-grow] md:duration-700 md:ease-out md:hover:flex-[2.2]"
					>
						<EditorialPicture
							asset={homeAsset(m.slot)}
							sizes="(min-width: 768px) 45vw, 100vw"
							tone="dark"
							captionTop
							className="size-full [&_img]:transition-transform [&_img]:duration-700 group-hover:[&_img]:scale-105"
							fallback={<div className="absolute inset-0 bg-[#1C1B1D]" />}
						/>
						<span
							aria-hidden="true"
							className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0C0E14]/90 via-[#0C0E14]/20 to-transparent"
						/>
						<div className="absolute inset-x-0 bottom-0 p-5 text-[#F3EEE4] lg:p-7">
							<p className="font-display text-sm text-[#CDB98F]">
								{String(i + 1).padStart(2, "0")} / {String(FACTORY.moments.length).padStart(2, "0")}
							</p>
							<p className="mt-2 font-display text-2xl leading-tight lg:text-3xl">{m.label}</p>
							<p className="mt-2 max-w-xs text-sm text-[#F3EEE4]/75 transition-[opacity,transform] duration-500 md:translate-y-2 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100">
								{m.text}
							</p>
						</div>
					</li>
				))}
			</ul>

			<div className="container-page mt-20 grid items-center gap-8 lg:mt-28 lg:grid-cols-12" data-testid="home-campus">
				<div className="relative lg:col-span-8 lg:col-start-1 lg:row-start-1">
					<EditorialPicture
						parallax
						asset={homeAsset(FACTORY.campus.slot)}
						sizes="(min-width: 1024px) 66vw, 100vw"
						tone="dark"
						className="aspect-[4/5] rounded-2xl sm:aspect-[16/10]"
						fallback={<div className="absolute inset-0 bg-[#1C1B1D]" />}
					/>
				</div>
				<Reveal
					delay={0.1}
					className={cn(
						"relative z-10 -mt-32 mx-4 rounded-2xl p-6 text-[#F3EEE4] sm:p-8 lg:col-span-5 lg:col-start-8 lg:row-start-1 lg:mx-0 lg:mt-0",
						glass,
						"bg-[#0C0E14]/40",
					)}
				>
					<p className="text-2xs uppercase tracking-[0.22em] text-[#CDB98F]">{FACTORY.campus.eyebrow}</p>
					<p className="mt-4 font-display text-3xl leading-tight lg:text-4xl">{FACTORY.campus.title}</p>
					<p className="mt-4 text-sm leading-relaxed text-[#F3EEE4]/75">{FACTORY.campus.text}</p>
					<EditorialPicture
						asset={homeAsset(FACTORY.campus.inset)}
						sizes="(min-width: 1024px) 25vw, 80vw"
						tone="dark"
						className="mt-6 aspect-[3/2] rounded-lg"
						fallback={<div className="absolute inset-0 bg-[#1C1B1D]" />}
					/>
				</Reveal>
			</div>
		</section>
	);
}
