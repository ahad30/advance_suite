import Reveal from "@/components/Reveal/Reveal";
import { cn } from "@/utils/helpers";

/**
 * A numbered list of steps, divided by hairlines rather than boxed in cards.
 * @param {{ steps: { title: string, text: string }[], className?: string, "data-testid"?: string }} props
 */
export default function ProcessSteps({ steps, className, ...rest }) {
	return (
		<ol className={cn("grid gap-px bg-line md:grid-cols-2 xl:grid-cols-5", className)} {...rest}>
			{steps.map((s, i) => (
				<li key={s.title} className="bg-bg">
					<Reveal delay={i * 0.06} className="flex h-full gap-5 py-6 md:flex-col md:gap-4 md:p-6 xl:py-8">
						<span className="font-display text-3xl text-brass" aria-hidden="true">
							{String(i + 1).padStart(2, "0")}
						</span>
						<span>
							<span className="block font-display text-xl">{s.title}</span>
							<span className="mt-2 block text-sm text-ink-muted">{s.text}</span>
						</span>
					</Reveal>
				</li>
			))}
		</ol>
	);
}
