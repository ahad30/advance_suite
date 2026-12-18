import { useState } from "react";
import Button from "@/components/Button/Button";
import MaskReveal from "@/components/MaskReveal/MaskReveal";
import { SCENE_CLOTHS } from "@/content/heroSlides";
import { FIT_GUIDE, FIT_NOTE } from "@/content/homeContent";
import SuitIllustration from "@/features/Studio/SuitIllustration";
import { cn } from "@/utils/helpers";
import { DEFAULT_CONFIG } from "@/utils/studioConfig";

/**
 * The perfect fit: the Studio's three blocks drawn side by side in one cloth, so the difference is in the cut alone.
 * Each leads to the Studio in that fit and to the catalogue filtered by it.
 */
export default function FitGuide() {
	const [active, setActive] = useState("modern");
	const fit = FIT_GUIDE.find((f) => f.key === active) ?? FIT_GUIDE[1];

	return (
		<section aria-labelledby="home-fit" className="container-page section-y" data-testid="home-fit">
			<div className="grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-16">
				<div className="lg:col-span-4">
					<p className="eyebrow">The perfect fit</p>
					<h2 id="home-fit" className="mt-4 font-display text-display-sm font-medium text-balance">
						<MaskReveal>Three cuts, one cloth.</MaskReveal>
					</h2>
					<div className="mt-8 min-h-[7.5rem]" aria-live="polite" data-testid="home-fit-detail" data-fit={fit.key}>
						<p className="font-display text-3xl">{fit.label}</p>
						<p className="mt-3 text-base text-ink-muted">{fit.text}</p>
					</div>
					<div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap lg:flex-col xl:flex-row">
						<Button to={`/suit-studio?fit=${fit.key}`} variant="primary" data-testid="home-fit-studio">
							Try the {fit.label.toLowerCase()} fit
						</Button>
						<Button to={`/products?fit=${fit.catalogueFit}`} variant="outline" data-testid="home-fit-shop">
							Shop {fit.label.toLowerCase()} fit
						</Button>
					</div>
					<p className="mt-6 text-xs text-ink-muted">{FIT_NOTE}</p>
				</div>

				<div className="grid grid-cols-3 gap-2 sm:gap-6 lg:col-span-8" role="group" aria-label="Fits">
					{FIT_GUIDE.map((f) => {
						const selected = f.key === fit.key;
						return (
							<button
								key={f.key}
								type="button"
								onClick={() => setActive(f.key)}
								aria-pressed={selected}
								className="group flex flex-col items-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
								data-testid={`home-fit-${f.key}`}
							>
								<span
									className={cn(
										"relative block aspect-[3/4.4] w-full bg-[radial-gradient(ellipse_at_50%_30%,#4A443B,#1C1B1A)] transition-opacity duration-300",
										!selected && "opacity-55 group-hover:opacity-80",
									)}
								>
									<span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[12%] bg-[#2C2925]" />
									<span aria-hidden="true" className="absolute inset-0">
										<SuitIllustration
											config={{ ...DEFAULT_CONFIG, fabric: "sharkskin", fit: f.key }}
											fabric={SCENE_CLOTHS.sharkskin}
											className="absolute bottom-[4%] left-1/2 h-[92%] -translate-x-1/2"
										/>
									</span>
								</span>
								<span
									className={cn(
										"mt-4 border-b pb-1 text-xs uppercase tracking-[0.16em] transition-colors",
										selected ? "border-brass text-ink" : "border-transparent text-ink-muted",
									)}
								>
									{f.label}
								</span>
							</button>
						);
					})}
				</div>
			</div>
		</section>
	);
}
