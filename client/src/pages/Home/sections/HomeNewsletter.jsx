import MaskReveal from "@/components/MaskReveal/MaskReveal";
import NewsletterCard from "@/features/Newsletter/NewsletterCard";

/** The newsletter, as a postcard on a cutting table, with an oversized word set behind it. */
export default function HomeNewsletter() {
	return (
		<section
			aria-labelledby="home-newsletter"
			className="relative isolate overflow-hidden border-y border-line bg-surface section-y"
			data-testid="home-newsletter"
		>
			<p
				aria-hidden="true"
				className="pointer-events-none absolute -bottom-[0.22em] -left-[0.04em] -z-10 select-none whitespace-nowrap font-display text-[26vw] italic leading-none text-[#CDB98F]/[0.07]"
			>
				Letters
			</p>
			<div className="container-page grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-16">
				<div className="lg:col-span-4">
					<p className="eyebrow">Stay in the loop</p>
					<h2 id="home-newsletter" className="mt-4 font-display text-display-sm font-medium text-balance">
						<MaskReveal>A letter from the cutting table.</MaskReveal>
					</h2>
					<p className="mt-4 max-w-sm text-base text-ink-muted">
						Write your address on the card and send it. You can leave the list whenever you like.
					</p>
				</div>
				<NewsletterCard source="home" testId="home-newsletter-card" className="lg:col-span-8 lg:-rotate-1" />
			</div>
		</section>
	);
}
