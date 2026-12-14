import Button from "@/components/Button/Button";
import ResponsiveImage from "@/components/ResponsiveImage/ResponsiveImage";
import Reveal from "@/components/Reveal/Reveal";
import { useGetCollectionsQuery } from "@/features/Catalog/catalogApi";

/** Full-bleed opening image (the first featured collection's) with the headline and the wholesale and retail ways in. */
export default function Hero() {
	const { data } = useGetCollectionsQuery();
	const lead = data?.find((c) => c.isFeatured && c.heroImage);

	return (
		<section aria-labelledby="hero-title" className="relative isolate overflow-hidden bg-ink text-bg" data-testid="home-hero">
			{lead?.heroImage && <ResponsiveImage src={lead.heroImage} alt="" priority className="absolute inset-0 -z-10" />}
			<div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink/90 via-ink/50 to-ink/20" aria-hidden="true" />
			<div className="container-page flex min-h-[78svh] flex-col justify-end pb-16 pt-32 md:min-h-[86svh] md:pb-24">
				<Reveal>
					<p className="eyebrow text-bg/80">Wholesale · Private label · Ready to wear</p>
					<h1
						id="hero-title"
						className="mt-5 max-w-3xl font-display text-display-sm font-medium text-balance md:text-display-md"
					>
						Tailored menswear for retailers, uniform programmes and private labels.
					</h1>
					<p className="mt-6 max-w-xl text-base text-bg/85 md:text-lg">
						Request a quotation for jackets, suits, trousers and shirts by size and quantity, in your cloth and under
						your label. Single pieces are available from the ready-to-wear line.
					</p>
					<div className="mt-10 flex flex-wrap gap-4">
						<Button to="/wholesale#quote" variant="light" size="lg" data-testid="hero-quote">
							Request a wholesale quote
						</Button>
						<Button to="/products" variant="inverse" size="lg" data-testid="hero-shop">
							Shop ready to wear
						</Button>
					</div>
				</Reveal>
			</div>
		</section>
	);
}
