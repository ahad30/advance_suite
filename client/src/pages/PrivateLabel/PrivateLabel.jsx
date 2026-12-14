import { Helmet } from "react-helmet-async";
import SectionHeading from "@/components/SectionHeading/SectionHeading";
import { ILLUSTRATIVE_NOTE, PRIVATE_LABEL_OPTIONS } from "@/content/wholesale";
import FeatureList from "@/Shared/FeatureList/FeatureList";
import PageHeader from "@/Shared/PageHeader/PageHeader";
import ProcessSteps from "@/Shared/ProcessSteps/ProcessSteps";
import QuoteCta from "@/Shared/QuoteCta/QuoteCta";

const STEPS = [
	{ title: "Share your brand pack", text: "Logos, label artwork, colours and any existing tech packs." },
	{ title: "Choose styles and cloth", text: "Start from a catalogue style or a specification of your own." },
	{ title: "Approve label samples", text: "Labels, tags and packaging are sampled with the first garment." },
	{ title: "Production run", text: "Garments are made, labelled and packed to your specification." },
	{ title: "Reorder", text: "The approved specification is kept, so a repeat order matches the first." },
];

/** What private label covers and how a private-label order runs. */
export default function PrivateLabel() {
	return (
		<>
			<Helmet>
				<title>Private label tailoring | Advance Suite</title>
				<meta
					name="description"
					content="Tailored garments under your own label, with your trims, linings and packaging."
				/>
			</Helmet>
			<PageHeader
				crumbs={[{ label: "Wholesale", to: "/wholesale" }, { label: "Private label" }]}
				eyebrow="Private label"
				title="Your label, on tailoring specified to your standard."
				intro="Jackets, suits, trousers and shirts finished with your labels, trims and packaging, documented so every reorder matches."
			/>
			<section aria-labelledby="pl-options" className="container-page section-y">
				<SectionHeading id="pl-options" eyebrow="What it covers" title="Every branded detail, specified once" />
				<FeatureList items={PRIVATE_LABEL_OPTIONS} className="mt-12" data-testid="private-label-options" />
			</section>
			<section aria-labelledby="pl-process" className="border-t border-line">
				<div className="container-page section-y">
					<SectionHeading id="pl-process" eyebrow="Process" title="How a private-label order runs" />
					<ProcessSteps steps={STEPS} className="mt-12" />
					<p className="mt-6 text-xs text-ink-muted">{ILLUSTRATIVE_NOTE}</p>
				</div>
			</section>
			<QuoteCta title="Starting a private-label range?" />
		</>
	);
}
