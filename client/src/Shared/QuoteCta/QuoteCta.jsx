import Button from "@/components/Button/Button";

/**
 * The navy band that ends wholesale pages with the way to ask for a quote.
 * @param {{ title?: string, text?: string }} props
 */
export default function QuoteCta({
	title = "Planning a wholesale or private-label order?",
	text = "Tell us the garments, sizes and quantities you need. A quotation comes back line by line, ready to revise.",
}) {
	return (
		<section
			aria-labelledby="quote-cta-title"
			className="border-y border-line bg-night text-[#F3EEE4]"
			data-testid="quote-cta"
		>
			<div className="container-page flex flex-col gap-8 py-14 md:flex-row md:items-center md:justify-between md:py-16">
				<div className="max-w-2xl">
					<h2 id="quote-cta-title" className="font-display text-display-sm font-medium text-balance">
						{title}
					</h2>
					<p className="mt-4 text-base opacity-85">{text}</p>
				</div>
				<div className="flex shrink-0 flex-wrap gap-4">
					<Button to="/quote" variant="light" size="lg" data-testid="quote-cta-request">
						Request a quote
					</Button>
					<Button to="/fabrics" variant="inverse" size="lg">
						Browse fabrics
					</Button>
				</div>
			</div>
		</section>
	);
}
