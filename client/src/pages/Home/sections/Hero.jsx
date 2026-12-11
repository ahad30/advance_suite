import Button from "@/components/Button/Button";
import ResponsiveImage from "@/components/ResponsiveImage/ResponsiveImage";
import Reveal from "@/components/Reveal/Reveal";
import { useGetCollectionsQuery } from "@/features/Catalog/catalogApi";

/** Full-bleed opening image (the first featured collection's) with the headline and the two main ways in. */
export default function Hero() {
	const { data } = useGetCollectionsQuery();
	const lead = data?.find((c) => c.isFeatured && c.heroImage);

	return (
		<section aria-labelledby="hero-title" className="relative isolate overflow-hidden bg-ink text-bg" data-testid="home-hero">
			{lead?.heroImage && <ResponsiveImage src={lead.heroImage} alt="" priority className="absolute inset-0 -z-10" />}
			<div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink/90 via-ink/50 to-ink/20" aria-hidden="true" />
			<div className="container-page flex min-h-[78svh] flex-col justify-end pb-16 pt-32 md:min-h-[86svh] md:pb-24">
				<Reveal>
					<p className="eyebrow text-bg/80">Tailoring · Made to measure</p>
					<h1 id="hero-title" className="mt-5 max-w-4xl font-display text-display-lg font-medium text-balance">
						Tailoring, cut with quiet intent.
					</h1>
					<p className="mt-6 max-w-xl text-base text-bg/85 md:text-lg">
						Jackets and suits in cloth from small mills, finished by hand, with alterations on us.
					</p>
					<div className="mt-10 flex flex-wrap gap-4">
						<Button to="/products" variant="accent" size="lg" data-testid="hero-shop">
							Shop the collection
						</Button>
						<Button to="/made-to-measure" variant="inverse" size="lg" data-testid="hero-mtm">
							Made to measure
						</Button>
					</div>
				</Reveal>
			</div>
		</section>
	);
}
