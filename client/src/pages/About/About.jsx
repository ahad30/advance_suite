import { Helmet } from "react-helmet-async";
import SectionHeading from "@/components/SectionHeading/SectionHeading";
import useScrollToHash from "@/Hooks/useScrollToHash";
import FeatureList from "@/Shared/FeatureList/FeatureList";
import PageHeader from "@/Shared/PageHeader/PageHeader";

const DEMONSTRATES = [
	{ title: "Wholesale storefront", text: "Separate journeys for business buyers and individual shoppers." },
	{ title: "Quote requests", text: "Garments, sizes, cloth, labelling and delivery captured in one request." },
	{ title: "Owner dashboard", text: "Inquiry pipeline, quotations and the figures an owner checks each morning." },
	{ title: "Customer portal", text: "Buyers review quotations, accept them and follow production." },
	{ title: "Production tracking", text: "Configurable stages with a dated history for every order." },
	{ title: "Ready-to-wear catalogue", text: "Search, filters, size guides and availability for single pieces." },
];

const STORED = [
	{
		title: "No cookies yet",
		text: "When saved quote drafts and the cart arrive, a random identifier in a signed, http-only cookie will link them to your browser. It will hold no personal details.",
	},
	{
		title: "Browser storage",
		text: "Whether you have dismissed the cookie notice. It stays in your browser and is never sent to the server.",
	},
	{
		title: "Nothing else",
		text: "No analytics, advertising or tracking scripts are loaded, and nothing is shared with third parties.",
	},
];

/** What this prototype is, who made it, what it demonstrates and what it stores. */
export default function About() {
	useScrollToHash();
	return (
		<>
			<Helmet>
				<title>About this prototype | Advance Suite</title>
				<meta name="description" content="Advance Suite is an independent SaihanLabs demonstration prototype." />
			</Helmet>
			<PageHeader
				crumbs={[{ label: "About" }]}
				eyebrow="About"
				title="An independent demonstration prototype."
				intro="Advance Suite is built by SaihanLabs to show how a menswear manufacturer could run wholesale, private-label and retail sales from one platform."
			/>
			<section aria-labelledby="about-what" className="container-page section-y grid gap-12 lg:grid-cols-12">
				<div className="lg:col-span-5">
					<h2 id="about-what" className="font-display text-display-sm font-medium">
						What this site is, and is not
					</h2>
				</div>
				<div className="flex flex-col gap-5 text-base text-ink-muted lg:col-span-7" data-testid="about-statement">
					<p>
						This is a working prototype, not a live store. Products, prices, fabrics, mills, reviews, customers and
						orders are fictional demonstration data, and nothing can be bought or delivered.
					</p>
					<p>
						It is not affiliated with, endorsed by or operated for any existing manufacturer or brand. Production
						stages, minimum quantities and lead times shown here are configurable examples, not commitments.
					</p>
				</div>
			</section>
			<section aria-labelledby="about-demonstrates" className="border-t border-line">
				<div className="container-page section-y">
					<SectionHeading
						id="about-demonstrates"
						eyebrow="Scope"
						title="What the prototype demonstrates"
						description="Some of these are built; the rest arrive in later releases and are labelled as demonstrations until they work."
					/>
					<FeatureList items={DEMONSTRATES} className="mt-12" />
				</div>
			</section>
			<section id="privacy" aria-labelledby="about-privacy" className="scroll-mt-24 border-t border-line bg-surface">
				<div className="container-page section-y">
					<SectionHeading id="about-privacy" eyebrow="Data and cookies" title="What this site stores" />
					<FeatureList items={STORED} className="mt-12" data-testid="about-privacy" />
				</div>
			</section>
		</>
	);
}
