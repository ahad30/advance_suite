import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import Button from "@/components/Button/Button";
import SectionHeading from "@/components/SectionHeading/SectionHeading";
import DemoNotice from "@/Shared/DemoNotice/DemoNotice";
import FeatureList from "@/Shared/FeatureList/FeatureList";
import PageHeader from "@/Shared/PageHeader/PageHeader";
import ProcessSteps from "@/Shared/ProcessSteps/ProcessSteps";

const STEPS = [
	{ title: "Choose the cloth", text: "Pick from the fabric library, with weights and weaves for every season." },
	{ title: "Shape the style", text: "Lapels, buttons, vents, pockets and lining, each shown as you choose." },
	{ title: "Send your measurements", text: "Measure at home with a step-by-step guide, in centimetres or inches." },
	{ title: "Review and confirm", text: "Check every choice and measurement on one page before the order is placed." },
];

const CHOICES = [
	{ title: "Lapel", text: "Notch, peak or shawl, in a choice of widths." },
	{ title: "Closure", text: "Single-breasted with one, two or three buttons, or double-breasted." },
	{ title: "Vents and pockets", text: "Centre or side vents; flap, jetted or patch pockets." },
	{ title: "Lining", text: "Full or half lining, in a contrast colour if you like." },
];

/** Made to measure: how it will work. Style choices can be explored in the Suit Studio; measuring and ordering one suit online is on the retail roadmap. */
export default function MadeToMeasure() {
	return (
		<>
			<Helmet>
				<title>Made to measure | Advance Suite</title>
				<meta name="description" content="How made-to-measure tailoring works: cloth, style, measurements and review." />
			</Helmet>
			<PageHeader
				crumbs={[{ label: "Made to measure" }]}
				eyebrow="Made to measure"
				title="A suit drafted from your measurements."
				intro="Choose the cloth, shape the style and send your measurements. Each suit is cut individually rather than taken from a size chart."
			>
				<div className="mt-8 flex flex-wrap gap-4">
					<Button to="/fabrics" variant="accent" size="lg">
						Browse the cloth
					</Button>
					<Button to="/products" variant="outline" size="lg">
						Shop ready to wear
					</Button>
				</div>
			</PageHeader>
			<section aria-labelledby="mtm-steps" className="container-page section-y">
				<SectionHeading id="mtm-steps" eyebrow="How it works" title="Four steps, one person" />
				<ProcessSteps steps={STEPS} className="mt-12 xl:grid-cols-4" />
			</section>
			<section aria-labelledby="mtm-choices" className="border-t border-line">
				<div className="container-page section-y">
					<SectionHeading id="mtm-choices" eyebrow="Style choices" title="What you can choose" />
					<FeatureList items={CHOICES} columns={4} className="mt-12" />
					<DemoNotice title="Explore the style in the Suit Studio" className="mt-12" data-testid="mtm-notice">
						Cloth, lapel, buttons, lining and fit can be tried on an illustration in the{" "}
						<Link to="/suit-studio" className="link-underline text-ink">
							Suit Studio
						</Link>
						. Taking measurements and ordering a single made-to-measure suit online is not available in this prototype
						yet.
					</DemoNotice>
				</div>
			</section>
		</>
	);
}
