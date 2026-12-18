import { useEffect, useRef, useState } from "react";
import MaskReveal from "@/components/MaskReveal/MaskReveal";
import { homeAsset } from "@/content/homeAssets";
import { CRAFT_NOTE, CRAFT_STAGES } from "@/content/homeContent";
import useMediaQuery from "@/Hooks/useMediaQuery";
import { cn } from "@/utils/helpers";
import CraftDrawing from "./parts/CraftDrawing";
import EditorialPicture from "./parts/EditorialPicture";

const WIDE = "(min-width: 1024px)";
const count = String(CRAFT_STAGES.length).padStart(2, "0");

/** One stage's picture: its photograph when supplied, else the drawing. */
const StagePicture = ({ stage, className }) => (
	<EditorialPicture
		asset={homeAsset(stage.slot)}
		tone="dark"
		sizes="(min-width: 1024px) 45vw, 100vw"
		className={className}
		fallback={<CraftDrawing stage={stage.key} />}
	/>
);

/**
 * From fabric to fashion: six illustrative stages. On wide screens the picture stays in place and changes as each
 * stage's text scrolls past; elsewhere every stage carries its own picture, so the story reads the same without motion.
 */
export default function CraftStory() {
	const wide = useMediaQuery(WIDE);
	const [active, setActive] = useState(0);
	const steps = useRef(/** @type {(HTMLLIElement | null)[]} */ ([]));

	useEffect(() => {
		if (!wide || typeof IntersectionObserver === "undefined") return undefined;
		const observer = new IntersectionObserver(
			(entries) => {
				const hit = entries.find((e) => e.isIntersecting);
				if (hit) setActive(Number(/** @type {HTMLElement} */ (hit.target).dataset.index));
			},
			{ rootMargin: "-45% 0px -45% 0px" },
		);
		steps.current.forEach((el) => el && observer.observe(el));
		return () => observer.disconnect();
	}, [wide]);

	return (
		<section
			aria-labelledby="home-craft"
			className="bg-[#0E1424] text-[#F3EEE4] section-y"
			data-testid="home-craft"
			data-active={CRAFT_STAGES[active].key}
		>
			<div className="container-page">
				<div className="max-w-3xl">
					<p className="text-2xs uppercase tracking-[0.2em] text-[#CDB98F]">From fabric to fashion</p>
					<h2 id="home-craft" className="mt-4 font-display text-display-sm font-medium text-balance">
						<MaskReveal>Six stages between a bolt of cloth and a finished suit.</MaskReveal>
					</h2>
					<p className="mt-4 text-sm text-[#F3EEE4]/60" data-testid="home-craft-note">
						{CRAFT_NOTE}
					</p>
				</div>

				<div className="mt-14 lg:grid lg:grid-cols-12 lg:gap-16">
					{wide && (
						<div className="lg:col-span-6">
							<div className="sticky top-28">
								<div className="relative aspect-square" data-testid="home-craft-stage">
									{CRAFT_STAGES.map((stage, i) => (
										<div
											key={stage.key}
											className={cn(
												"absolute inset-0 transition-opacity duration-700 ease-out motion-reduce:transition-none",
												i === active ? "opacity-100" : "opacity-0",
											)}
											aria-hidden={i !== active}
										>
											<StagePicture stage={stage} className="size-full" />
										</div>
									))}
								</div>
								<div className="mt-5 flex items-center gap-4 text-2xs uppercase tracking-[0.18em] text-[#F3EEE4]/60">
									<span className="tabular-nums text-[#F3EEE4]">
										{String(active + 1).padStart(2, "0")} / {count}
									</span>
									<span className="flex flex-1 gap-1.5" aria-hidden="true">
										{CRAFT_STAGES.map((stage, i) => (
											<span
												key={stage.key}
												className={cn(
													"h-px flex-1 transition-colors duration-500",
													i <= active ? "bg-[#CDB98F]" : "bg-white/15",
												)}
											/>
										))}
									</span>
								</div>
							</div>
						</div>
					)}

					<ol className="flex flex-col gap-14 lg:col-span-6 lg:gap-0">
						{CRAFT_STAGES.map((stage, i) => (
							<li
								key={stage.key}
								ref={(el) => {
									steps.current[i] = el;
								}}
								data-index={i}
								className="lg:flex lg:min-h-[72vh] lg:items-center"
								data-testid={`home-craft-step-${stage.key}`}
							>
								<div
									className={cn(
										"transition-opacity duration-500 motion-reduce:transition-none",
										wide && i !== active && "opacity-40",
									)}
								>
									{!wide && <StagePicture stage={stage} className="mb-6 aspect-square w-full max-w-md" />}
									<p className="font-display text-4xl text-[#CDB98F]" aria-hidden="true">
										{String(i + 1).padStart(2, "0")}
									</p>
									<h3 className="mt-3 font-display text-3xl leading-tight lg:text-4xl">{stage.title}</h3>
									<p className="mt-4 max-w-md text-base text-[#F3EEE4]/70">{stage.text}</p>
								</div>
							</li>
						))}
					</ol>
				</div>
			</div>
		</section>
	);
}
