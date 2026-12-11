import { cn } from "@/utils/helpers";

/** @typedef {"new" | "sale" | "low_stock" | "sold_out" | "neutral"} BadgeTone */

const TONES = {
	new: "bg-ink text-bg",
	sale: "bg-accent text-accent-ink",
	low_stock: "bg-warning/15 text-warning",
	sold_out: "bg-surface-2 text-ink-muted",
	neutral: "border border-line text-ink",
};

/**
 * A small uppercase label, e.g. on a product card: "New", "Sale", "Only 2 left", "Sold out".
 * @param {{ tone?: BadgeTone, className?: string, children: import("react").ReactNode }} props
 */
export default function Badge({ tone = "neutral", className, children }) {
	return (
		<span
			className={cn(
				"inline-flex h-6 items-center px-2 text-[10px] font-semibold uppercase tracking-[0.14em]",
				TONES[tone],
				className,
			)}
		>
			{children}
		</span>
	);
}
