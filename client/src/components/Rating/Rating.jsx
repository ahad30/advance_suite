import { Star } from "lucide-react";
import { cn } from "@/utils/helpers";

/**
 * @typedef {object} RatingProps
 * @property {number} value 0 to 5, may be fractional (4.33)
 * @property {number} [count] Number of reviews, shown after the stars
 * @property {"sm" | "md"} [size]
 * @property {string} [className]
 */

/**
 * Five stars filled to the rating. Screen readers hear "Rated 4.3 out of 5, 3 reviews" instead of five icons.
 * @param {RatingProps} props
 */
export default function Rating({ value, count, size = "sm", className }) {
	const rounded = Math.round(value * 10) / 10;
	const percent = Math.max(0, Math.min(100, (value / 5) * 100));
	const star = size === "sm" ? "size-3.5" : "size-5";
	const label = `Rated ${rounded} out of 5${count !== undefined ? `, ${count} review${count === 1 ? "" : "s"}` : ""}`;
	return (
		<span className={cn("inline-flex items-center gap-2", className)} role="img" aria-label={label}>
			<span className="relative inline-flex" aria-hidden="true">
				<span className="flex text-line">
					{[0, 1, 2, 3, 4].map((i) => (
						<Star key={i} className={star} fill="currentColor" strokeWidth={0} />
					))}
				</span>
				<span className="absolute inset-0 flex overflow-hidden text-brass" style={{ width: `${percent}%` }}>
					{[0, 1, 2, 3, 4].map((i) => (
						<Star key={i} className={cn(star, "shrink-0")} fill="currentColor" strokeWidth={0} />
					))}
				</span>
			</span>
			{count !== undefined && (
				<span aria-hidden="true" className="text-xs text-ink-muted">
					({count})
				</span>
			)}
		</span>
	);
}
