import { cn } from "@/utils/helpers";
import { formatMoney } from "@/utils/formatters";

/**
 * @typedef {object} PriceTagProps
 * @property {number} price cents
 * @property {number | null} [compareAtPrice] cents; shown struck through only when higher than the price
 * @property {string} [currency]
 * @property {boolean} [from] Prefix "From", for products whose sizes cost different amounts
 * @property {"sm" | "md" | "lg"} [size]
 * @property {string} [className]
 */

const SIZES = { sm: "text-sm", md: "text-base", lg: "text-2xl" };

/**
 * A price, with the old price struck through when it is on sale. Screen readers hear "Sale price $385, was $445".
 * @param {PriceTagProps} props
 */
export default function PriceTag({ price, compareAtPrice, currency = "USD", from = false, size = "md", className }) {
	const onSale = compareAtPrice != null && compareAtPrice > price;
	const now = formatMoney(price, currency);
	return (
		<span className={cn("inline-flex items-baseline gap-2", SIZES[size], className)}>
			{onSale ? (
				<>
					<span className="sr-only">{`Sale price ${now}, was ${formatMoney(compareAtPrice, currency)}`}</span>
					<span aria-hidden="true" className="font-medium text-accent">
						{from && "From "}
						{now}
					</span>
					<s aria-hidden="true" className="text-[0.85em] text-ink-muted">
						{formatMoney(compareAtPrice, currency)}
					</s>
				</>
			) : (
				<span className="font-medium">
					{from && "From "}
					{now}
				</span>
			)}
		</span>
	);
}
