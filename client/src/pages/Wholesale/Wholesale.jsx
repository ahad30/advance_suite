import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import Button from "@/components/Button/Button";
import SectionHeading from "@/components/SectionHeading/SectionHeading";
import { CUSTOMISATION_OPTIONS, ILLUSTRATIVE_NOTE, WHOLESALE_SEGMENTS, WHOLESALE_STEPS } from "@/content/wholesale";
import { useGetCategoriesQuery } from "@/features/Catalog/catalogApi";
import useScrollToHash from "@/Hooks/useScrollToHash";
import FeatureList from "@/Shared/FeatureList/FeatureList";
import PageHeader from "@/Shared/PageHeader/PageHeader";
import ProcessSteps from "@/Shared/ProcessSteps/ProcessSteps";
import { categoryPath } from "@/utils/navigation";

const QUOTE_FIELDS = [
	"Garment categories and styles",
	"Fabric and colour for each line",
	"Quantity for every size",
	"Private label, trims and packaging",
	"Sample requests",
	"Tech packs, sketches and reference files",
	"Delivery country, address and target date",
	"Company and contact details",
];

/** The wholesale landing page: who it serves, what can be ordered, how an order runs, and the quote request. */
export default function Wholesale() {
	useScrollToHash();
	const { data: categories } = useGetCategoriesQuery();
	const garments = (categories ?? []).filter((c) => c.productCount > 0);

	return (
		<>
			<Helmet>
				<title>Wholesale tailoring | Advance Suite</title>
				<meta
					name="description"
					content="Wholesale jackets, suits, trousers and shirts by size and quantity, with private label and packaging."
				/>
			</Helmet>
			<PageHeader
				crumbs={[{ label: "Wholesale" }]}
				eyebrow="Wholesale"
				title="Tailoring in quantity, specified piece by piece."
				intro="For retailers, uniform programmes, event parties and private-label brands. One request covers garments, cloth, a full size run, labelling and delivery."
			>
				<div className="mt-8 flex flex-wrap gap-4">
					<Button to="#quote" variant="accent" size="lg" data-testid="wholesale-quote">
						Request a quote
					</Button>
					<Button to="/private-label" variant="outline" size="lg">
						Private label
					</Button>
				</div>
			</PageHeader>

			<section aria-labelledby="wholesale-who" className="container-page section-y">
				<SectionHeading id="wholesale-who" eyebrow="Who it is for" title="Built around how buyers order" />
				<FeatureList items={WHOLESALE_SEGMENTS} columns={4} className="mt-12" data-testid="wholesale-segments" />
			</section>

			<section aria-labelledby="wholesale-garments" className="border-y border-line bg-surface">
				<div className="container-page section-y grid gap-12 lg:grid-cols-12">
					<div className="lg:col-span-5">
						<SectionHeading
							id="wholesale-garments"
							eyebrow="Garments"
							title="What can be ordered"
							description="Every ready-to-wear style can be ordered in quantity. Browse a category to see the styles, cloth and size ranges."
						/>
					</div>
					<ul
						className="grid content-start gap-px bg-line sm:grid-cols-2 lg:col-span-7"
						data-testid="wholesale-garments"
					>
						{garments.map((c) => (
							<li key={c.slug} className="bg-surface">
								<Link
									to={categoryPath(c.slug)}
									className="flex items-baseline justify-between gap-4 py-4 hover:text-accent sm:px-4"
								>
									<span className="font-display text-xl">{c.name}</span>
									<span className="text-xs text-ink-muted">{c.productCount} styles</span>
								</Link>
							</li>
						))}
					</ul>
				</div>
			</section>

			<section aria-labelledby="wholesale-options" className="container-page section-y">
				<SectionHeading
					id="wholesale-options"
					eyebrow="Specification"
					title="Everything on one request"
					action={
						<Button to="/fabrics" variant="link">
							Browse the fabric library
						</Button>
					}
				/>
				<FeatureList items={CUSTOMISATION_OPTIONS} className="mt-12" />
			</section>

			<section aria-labelledby="wholesale-process" className="border-t border-line">
				<div className="container-page section-y">
					<SectionHeading id="wholesale-process" eyebrow="Process" title="From brief to delivery" />
					<ProcessSteps steps={WHOLESALE_STEPS} className="mt-12" />
					<p className="mt-6 text-xs text-ink-muted">{ILLUSTRATIVE_NOTE}</p>
				</div>
			</section>

			<section
				id="quote"
				aria-labelledby="wholesale-quote-title"
				className="scroll-mt-24 border-t border-line bg-surface"
				data-testid="wholesale-quote-section"
			>
				<div className="container-page section-y grid gap-12 lg:grid-cols-12">
					<div className="lg:col-span-5">
						<p className="eyebrow">Request a quote</p>
						<h2 id="wholesale-quote-title" className="mt-4 font-display text-display-sm font-medium text-balance">
							One request, every detail of the order
						</h2>
						<p className="mt-5 text-base text-ink-muted">
							The quote builder walks through each part of the order, saves your progress as you go and returns a
							reference number when it is sent.
						</p>
					</div>
					<div className="lg:col-span-7">
						<h3 className="eyebrow mb-5">What the request collects</h3>
						<ul className="grid gap-x-8 gap-y-3 text-sm sm:grid-cols-2">
							{QUOTE_FIELDS.map((f) => (
								<li key={f} className="flex items-baseline gap-3">
									<span aria-hidden="true" className="h-px w-4 shrink-0 translate-y-[-0.25em] bg-brass" />
									{f}
								</li>
							))}
						</ul>
						<div className="mt-10 flex flex-wrap gap-3" data-testid="wholesale-quote-actions">
							<Button to="/quote" size="lg" data-testid="wholesale-quote-start">
								Start a quote request
							</Button>
							<Button to="/suit-studio" variant="outline" size="lg">
								Design in the Suit Studio
							</Button>
							<Button to="/quote?type=samples" variant="link">
								Only need cloth samples?
							</Button>
						</div>
						<p className="mt-4 text-xs text-ink-muted" data-testid="wholesale-quote-notice">
							Demonstration: requests are stored in this prototype&apos;s own database and no email is sent. Minimum
							quantities and prices are demonstration values.
						</p>
					</div>
				</div>
			</section>
		</>
	);
}
