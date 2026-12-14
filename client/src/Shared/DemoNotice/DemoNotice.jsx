import Badge from "@/components/Badge/Badge";
import { cn } from "@/utils/helpers";

/**
 * Marks a feature that is shown but not yet working in this prototype, and says when it arrives.
 * @param {{ title: string, children: import("react").ReactNode, className?: string, "data-testid"?: string }} props
 */
export default function DemoNotice({ title, children, className, ...rest }) {
	return (
		<div className={cn("border border-dashed border-brass/70 bg-bg p-6", className)} role="note" {...rest}>
			<div className="flex flex-wrap items-center gap-3">
				<Badge tone="neutral">Demonstration</Badge>
				<p className="text-sm font-medium">{title}</p>
			</div>
			<div className="mt-3 text-sm text-ink-muted">{children}</div>
		</div>
	);
}
