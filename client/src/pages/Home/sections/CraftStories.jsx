import { ArrowRight } from "lucide-react";
import { useId } from "react";
import { Link } from "react-router-dom";
import Reveal from "@/components/Reveal/Reveal";
import { SCENE_CLOTHS } from "@/content/heroSlides";
import { homeAsset } from "@/content/homeAssets";
import { STORIES } from "@/content/homeContent";
import ClothPattern from "@/features/Studio/ClothPattern";
import { weaveFromLabel } from "@/features/Studio/colour";
import EditorialPicture from "./parts/EditorialPicture";

const FAN = ["glen", "herringbone", "charcoal", "windowpane", "navy"];

/** Five cloth cards fanned out on a table: the lead story's picture until a photograph is supplied. */
function SwatchFan() {
	const uid = useId().replace(/:/g, "");
	return (
		<svg viewBox="0 0 900 600" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" aria-hidden="true">
			<defs>
				{FAN.map((key) => (
					<ClothPattern
						key={key}
						id={`${uid}-${key}`}
						weave={weaveFromLabel(SCENE_CLOTHS[key].weave)}
						base={SCENE_CLOTHS[key].colorHex}
					/>
				))}
				<linearGradient id={`${uid}-light`} x1="0" y1="0" x2="1" y2="1">
					<stop offset="0" stopColor="#fff" stopOpacity="0.16" />
					<stop offset="1" stopColor="#000" stopOpacity="0.25" />
				</linearGradient>
			</defs>
			<rect width="900" height="600" fill="#D9CFBC" />
			<rect width="900" height="600" fill={`url(#${uid}-light)`} />
			{FAN.map((key, i) => (
				<g key={key} transform={`translate(450 560) rotate(${-34 + i * 17}) translate(-95 -470)`}>
					<rect x="6" y="10" width="190" height="400" fill="#000" opacity="0.18" />
					<rect width="190" height="400" fill={`url(#${uid}-${key})`} />
					<rect width="190" height="400" fill={`url(#${uid}-light)`} />
					{i === FAN.length - 1 && (
						<>
							<rect y="352" width="190" height="48" fill="#F3EEE4" />
							<text x="16" y="382" fontFamily="var(--font-display), Georgia, serif" fontSize="17" fill="#2A2A2A">
								{SCENE_CLOTHS[key].name}
							</text>
						</>
					)}
				</g>
			))}
		</svg>
	);
}

/** Short editorial notes on cloth, construction and private label, each leading to a page that already exists. */
export default function CraftStories() {
	const [lead, ...rest] = STORIES;
	return (
		<section aria-labelledby="home-stories" className="bg-surface section-y" data-testid="home-stories">
			<div className="container-page">
				<p className="eyebrow">Craftsmanship stories</p>
				<h2 id="home-stories" className="mt-4 max-w-2xl font-display text-display-sm font-medium text-balance">
					Notes on what makes a garment last.
				</h2>

				<article
					className="mt-12 grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-16"
					data-testid={`home-story-${lead.key}`}
				>
					<EditorialPicture
						asset={homeAsset(lead.slot)}
						sizes="(min-width: 1024px) 58vw, 100vw"
						className="aspect-[3/2] lg:col-span-7"
						fallback={<SwatchFan />}
					/>
					<Reveal className="lg:col-span-5 lg:pb-4">
						<p className="text-2xs uppercase tracking-[0.18em] text-brass">{lead.eyebrow}</p>
						<h3 className="mt-3 font-display text-4xl leading-tight">{lead.title}</h3>
						<p className="mt-4 text-base text-ink-muted">{lead.text}</p>
						<Link
							to={lead.link.to}
							className="link-underline mt-6 inline-flex items-center gap-2 text-xs uppercase tracking-[0.14em]"
						>
							{lead.link.label} <ArrowRight aria-hidden="true" className="size-3.5" />
						</Link>
					</Reveal>
				</article>

				<div className="mt-16 grid gap-12 border-t border-line pt-12 md:grid-cols-2 lg:ml-[calc(100%*5/12)] lg:gap-16">
					{rest.map((story, i) => (
						<Reveal key={story.key} delay={i * 0.08}>
							<article data-testid={`home-story-${story.key}`}>
								<p className="font-display text-3xl text-brass" aria-hidden="true">
									{String(i + 2).padStart(2, "0")}
								</p>
								<p className="mt-4 text-2xs uppercase tracking-[0.18em] text-ink-muted">{story.eyebrow}</p>
								<h3 className="mt-2 font-display text-2xl leading-tight">{story.title}</h3>
								<p className="mt-3 text-sm text-ink-muted">{story.text}</p>
								<Link
									to={story.link.to}
									className="link-underline mt-5 inline-flex items-center gap-2 text-xs uppercase tracking-[0.14em]"
								>
									{story.link.label} <ArrowRight aria-hidden="true" className="size-3.5" />
								</Link>
							</article>
						</Reveal>
					))}
				</div>
			</div>
		</section>
	);
}
