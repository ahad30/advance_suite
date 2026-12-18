import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import Button from "@/components/Button/Button";
import MaskReveal from "@/components/MaskReveal/MaskReveal";
import Reveal from "@/components/Reveal/Reveal";
import { homeAsset } from "@/content/homeAssets";
import { JOURNEY } from "@/content/homeContent";
import ArchitectureBackdrop from "./hero/ArchitectureBackdrop";
import DrawnSuit from "./parts/DrawnSuit";
import EditorialPicture from "./parts/EditorialPicture";

const [WHOLESALE, RETAIL] = JOURNEY.paths;

function Points({ items, dark }) {
	return (
		<ul className={dark ? "mt-6 flex flex-col gap-2 text-sm text-[#F3EEE4]/80" : "mt-6 flex flex-col gap-2 text-sm text-ink"}>
			{items.map((point) => (
				<li key={point} className="flex items-baseline gap-3">
					<span aria-hidden="true" className="h-px w-5 shrink-0 translate-y-[-0.25em] bg-brass" />
					{point}
				</li>
			))}
		</ul>
	);
}

/** Two ways in, set against each other: the wholesale buyer on midnight navy, the individual on ivory. */
export default function Journey() {
	return (
		<section aria-labelledby="home-journey" data-testid="home-journey">
			<div className="container-page flex flex-col gap-4 py-14 lg:flex-row lg:items-end lg:justify-between lg:py-20">
				<div>
					<p className="eyebrow">Discover your journey</p>
					<h2
						id="home-journey"
						className="mt-4 max-w-3xl font-display text-display-sm font-medium text-balance lg:text-display-md"
					>
						<MaskReveal>{JOURNEY.title}</MaskReveal>
					</h2>
				</div>
				<p className="max-w-sm text-sm text-ink-muted lg:pb-2">
					One house, two ways to work with it: a collection made to your specification, or a piece from the
					ready-to-wear line.
				</p>
			</div>

			<div className="grid lg:grid-cols-[7fr_5fr]">
				<div
					className="relative isolate overflow-hidden bg-[#0E1424] text-[#F3EEE4] lg:min-h-[680px]"
					data-testid="home-journey-wholesale-panel"
				>
					<EditorialPicture
						parallax
						asset={homeAsset(WHOLESALE.slot)}
						tone="dark"
						sizes="(min-width: 1024px) 34vw, 100vw"
						className="aspect-[4/5] sm:aspect-[16/11] lg:absolute lg:inset-y-0 lg:right-0 lg:aspect-auto lg:w-[52%]"
						fallback={
							<div className="absolute inset-0">
								<ArchitectureBackdrop tone="night" className="absolute inset-0 size-full opacity-80" />
								<DrawnSuit
									cloth="charcoal"
									style={{ lapel: "peak" }}
									className="absolute bottom-[4%] left-[8%] h-[78%] opacity-70"
								/>
								<DrawnSuit cloth="navy" className="absolute bottom-[2%] right-[6%] h-[88%]" />
							</div>
						}
					/>
					<Reveal className="relative z-10 flex flex-col px-6 pb-14 pt-10 sm:px-10 lg:h-full lg:w-[52%] lg:justify-end lg:px-16 lg:pb-20">
						<p className="text-2xs uppercase tracking-[0.2em] text-[#CDB98F]">{WHOLESALE.eyebrow}</p>
						<h3 className="mt-4 font-display text-4xl font-medium leading-[1.05] text-balance lg:text-5xl">
							{WHOLESALE.title}
						</h3>
						<p className="mt-5 max-w-md text-base text-[#F3EEE4]/75">{WHOLESALE.text}</p>
						<Points items={WHOLESALE.points} dark />
						<div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
							<Button to={WHOLESALE.primary.to} variant="light" size="lg" data-testid="home-journey-wholesale">
								{WHOLESALE.primary.label}
							</Button>
							<Link
								to={WHOLESALE.secondary.to}
								className="link-underline text-xs uppercase tracking-[0.14em] text-[#F3EEE4]"
								data-testid="home-journey-wholesale-more"
							>
								{WHOLESALE.secondary.label}
							</Link>
						</div>
					</Reveal>
				</div>

				<div className="relative flex flex-col bg-surface" data-testid="home-journey-retail-panel">
					<EditorialPicture
						parallax
						asset={homeAsset(RETAIL.slot)}
						sizes="(min-width: 1024px) 30vw, 100vw"
						className="aspect-[4/5] bg-[#1F1D1B] sm:aspect-[16/11] lg:mx-12 lg:mt-12 lg:aspect-[4/3.4]"
						fallback={
							<div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_30%,#4A443B,#1C1B1A)]">
								<span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[22%] bg-[#2C2925]" />
								<DrawnSuit
									cloth="sharkskin"
									style={{ breasted: "double", buttons: 6, lapel: "peak", fit: "slim" }}
									className="absolute bottom-[6%] left-1/2 h-[86%] -translate-x-1/2"
								/>
							</div>
						}
					/>
					<Reveal delay={0.08} className="flex flex-1 flex-col px-6 pb-14 pt-10 sm:px-10 lg:px-12 lg:pb-20">
						<p className="eyebrow">{RETAIL.eyebrow}</p>
						<h3 className="mt-4 font-display text-4xl font-medium leading-[1.05] text-balance">{RETAIL.title}</h3>
						<p className="mt-5 max-w-md text-base text-ink-muted">{RETAIL.text}</p>
						<Points items={RETAIL.points} />
						<div className="mt-auto flex flex-wrap items-center gap-x-8 gap-y-4 pt-10">
							<Button to={RETAIL.primary.to} variant="primary" size="lg" data-testid="home-journey-retail">
								{RETAIL.primary.label}
								<ArrowRight aria-hidden="true" className="size-4" />
							</Button>
							<Link
								to={RETAIL.secondary.to}
								className="link-underline text-xs uppercase tracking-[0.14em]"
								data-testid="home-journey-retail-more"
							>
								{RETAIL.secondary.label}
							</Link>
						</div>
					</Reveal>
				</div>
			</div>
		</section>
	);
}
