import Button from "@/components/Button/Button";
import SectionHeading from "@/components/SectionHeading/SectionHeading";
import { ILLUSTRATIVE_NOTE, WHOLESALE_STEPS } from "@/content/wholesale";
import ProcessSteps from "@/Shared/ProcessSteps/ProcessSteps";

/** How a wholesale order runs, from brief to delivery. */
export default function WholesaleProcess() {
	return (
		<section aria-labelledby="home-process" className="container-page section-y" data-testid="home-process">
			<SectionHeading
				id="home-process"
				eyebrow="Wholesale"
				title="From brief to delivery"
				description="One request covers every garment, size and finish. Each step is recorded, so buyer and maker see the same order."
				action={
					<Button to="/wholesale" variant="link">
						How wholesale works
					</Button>
				}
			/>
			<ProcessSteps steps={WHOLESALE_STEPS} className="mt-12" />
			<p className="mt-6 text-xs text-ink-muted">{ILLUSTRATIVE_NOTE}</p>
		</section>
	);
}
