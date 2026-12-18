import { ArrowRight } from "lucide-react";
import { useState } from "react";
import Button from "@/components/Button/Button";
import Input from "@/components/Input/Input";
import MaskReveal from "@/components/MaskReveal/MaskReveal";
import { SCENE_CLOTHS } from "@/content/heroSlides";
import PackagingPreview from "@/features/Studio/PackagingPreview";
import SuitIllustration from "@/features/Studio/SuitIllustration";
import { cleanBrand, DEFAULT_CONFIG, DEFAULT_PRIVATE_LABEL, LABEL_STYLES, PACKAGING } from "@/utils/studioConfig";
import ChoiceRow from "./parts/ChoiceRow";

const STYLE_OPTIONS = LABEL_STYLES.map((s) => ({ key: s.key, label: s.label, hex: s.background }));
const INSIDE = { ...DEFAULT_CONFIG, view: "inside", lining: "paisley-navy" };

/**
 * Private label, tried on: a buyer types a brand name and sees it on an illustrative jacket label and packaging.
 * The name stays in the page's state; nothing is stored or sent.
 */
export default function PrivateLabelStudio() {
	const [label, setLabel] = useState({ ...DEFAULT_PRIVATE_LABEL, enabled: true });
	const set = (patch) => setLabel((l) => ({ ...l, ...patch }));

	return (
		<section aria-labelledby="home-private-label" className="bg-surface section-y" data-testid="home-private-label">
			<div className="container-page grid gap-14 lg:grid-cols-12 lg:gap-16">
				<div className="lg:col-span-5">
					<p className="eyebrow">Your brand, your identity</p>
					<h2 id="home-private-label" className="mt-4 font-display text-display-sm font-medium text-balance">
						<MaskReveal>See your name inside the jacket.</MaskReveal>
					</h2>
					<p className="mt-4 max-w-md text-base text-ink-muted">
						Type a brand name and choose how it is woven and packed. The preview is a concept to talk through, not a
						production proof.
					</p>

					<div className="mt-10 flex flex-col gap-7">
						<Input
							label="Brand name"
							value={label.brand}
							onChange={(e) => set({ brand: cleanBrand(e.target.value) })}
							maxLength={24}
							autoComplete="off"
							placeholder="Your label"
							hint="Stays in this browser. Nothing is sent or saved."
							data-testid="home-label-brand"
						/>
						<ChoiceRow
							legend="Label"
							options={STYLE_OPTIONS}
							value={label.labelStyle}
							onChange={(v) => set({ labelStyle: v })}
							testId="home-label-style"
						/>
						<ChoiceRow
							legend="Packaging"
							options={PACKAGING}
							value={label.packaging}
							onChange={(v) => set({ packaging: v })}
							testId="home-label-packaging"
						/>
					</div>

					<div className="mt-10 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
						<Button to="/quote" variant="accent" size="lg" data-testid="home-label-quote">
							Start a private-label quotation
						</Button>
						<Button to="/private-label" variant="outline" size="lg" data-testid="home-label-more">
							Private label in detail
							<ArrowRight aria-hidden="true" className="size-4" />
						</Button>
					</div>
				</div>

				<div className="relative lg:col-span-7" data-testid="home-label-preview" data-brand={label.brand}>
					<div className="relative ml-auto aspect-[4/5] w-full overflow-hidden bg-[#0E1424] sm:w-[82%]">
						<div className="absolute left-[-42%] top-[-6%] w-[184%]">
							<SuitIllustration
								config={INSIDE}
								fabric={SCENE_CLOTHS.navy}
								privateLabel={label}
								className="w-full"
							/>
						</div>
						<p className="absolute right-4 top-4 text-[10px] uppercase tracking-[0.18em] text-[#F3EEE4]/60">
							Concept · inside label
						</p>
					</div>
					<figure className="relative z-10 -mt-24 w-[72%] border border-line bg-surface-2 p-3 shadow-[0_24px_60px_-28px_rgba(0,0,0,0.8)] sm:absolute sm:bottom-[-6%] sm:left-0 sm:mt-0 sm:w-[48%]">
						<PackagingPreview packaging={label.packaging} brand={label.brand} labelStyle={label.labelStyle} />
						<figcaption className="mt-2 text-[10px] uppercase tracking-[0.18em] text-ink-muted">
							Concept · packaging
						</figcaption>
					</figure>
				</div>
			</div>
		</section>
	);
}
