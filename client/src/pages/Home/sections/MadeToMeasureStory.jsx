import Button from "@/components/Button/Button";
import Reveal from "@/components/Reveal/Reveal";

const STEPS = [
	{ title: "Choose the cloth", text: "Pick from the fabric library, with weights and weaves for every season." },
	{ title: "Shape the style", text: "Lapels, buttons, vents, pockets and lining, each shown as you choose." },
	{ title: "Send your measurements", text: "Measure at home with our guide, or book a fitting with a tailor." },
];

/** The made-to-measure story: three steps and the way into the configurator. */
export default function MadeToMeasureStory() {
	return (
		<section aria-labelledby="home-mtm" className="container-page section-y" data-testid="home-mtm">
			<div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
				<Reveal className="lg:col-span-5">
					<p className="eyebrow">Made to measure</p>
					<h2 id="home-mtm" className="mt-4 font-display text-display-sm font-medium text-balance">
						A suit drafted for one person: you.
					</h2>
					<p className="mt-6 text-base text-ink-muted">
						Our made-to-measure service starts from your measurements, not a size chart. Every suit is cut
						individually and arrives with a free first alteration.
					</p>
					<Button to="/made-to-measure" variant="primary" size="lg" className="mt-10">
						Start your suit
					</Button>
				</Reveal>
				<ol className="grid gap-px bg-line lg:col-span-7">
					{STEPS.map((s, i) => (
						<li key={s.title} className="bg-bg">
							<Reveal delay={i * 0.1} className="flex gap-6 py-8 lg:pl-10">
								<span className="font-display text-4xl text-brass" aria-hidden="true">
									{String(i + 1).padStart(2, "0")}
								</span>
								<span>
									<span className="block font-display text-2xl">{s.title}</span>
									<span className="mt-2 block text-sm text-ink-muted">{s.text}</span>
								</span>
							</Reveal>
						</li>
					))}
				</ol>
			</div>
		</section>
	);
}
