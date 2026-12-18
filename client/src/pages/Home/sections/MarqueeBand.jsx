import { MARQUEE } from "@/content/homeContent";

/** A band of the site's ways in, running slowly sideways; it stands still under reduced motion and pauses on hover. */
export default function MarqueeBand() {
	const words = [...MARQUEE, ...MARQUEE];
	return (
		<div
			className="group/marquee overflow-hidden border-y border-white/10 bg-[#141A2B] py-5 text-[#F3EEE4] sm:py-7"
			aria-hidden="true"
			data-testid="home-marquee"
		>
			<div className="marquee-track flex w-max items-center" style={{ "--marquee-duration": "48s" }}>
				{[0, 1].map((copy) => (
					<div key={copy} className="flex shrink-0 items-center">
						{words.map((w, i) => (
							<span key={`${copy}-${i}`} className="flex items-center">
								<span className="whitespace-nowrap px-6 font-display text-4xl italic leading-none sm:px-10 sm:text-6xl">
									{w}
								</span>
								<span className="size-2.5 shrink-0 rotate-45 bg-[#CDB98F]" />
							</span>
						))}
					</div>
				))}
			</div>
		</div>
	);
}
