import { cn } from "@/utils/helpers";

/**
 * The Advance Suite monogram: a fine diamond frame drawn in on first paint, with the initials set inside.
 * Decorative only; the wordmark beside it carries the name.
 * @param {{ className?: string }} props
 */
export default function LogoMark({ className }) {
	return (
		<svg viewBox="0 0 40 40" aria-hidden="true" className={cn("logo-mark size-9 shrink-0", className)}>
			<path d="M20 1.5 38.5 20 20 38.5 1.5 20Z" pathLength="1" className="logo-mark-frame" />
			<path d="M20 6 34 20 20 34 6 20Z" pathLength="1" className="logo-mark-frame logo-mark-inner" />
			<text x="20" y="24.2" textAnchor="middle" className="logo-mark-text">
				AS
			</text>
		</svg>
	);
}
