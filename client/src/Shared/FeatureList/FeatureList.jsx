import { cn } from "@/utils/helpers";

/**
 * Titled points in columns, separated by a top rule. Used for segments, options and what a page covers.
 * @param {{ items: { title: string, text: string }[], columns?: 2 | 3 | 4, className?: string, "data-testid"?: string }} props
 */
export default function FeatureList({ items, columns = 3, className, ...rest }) {
	return (
		<ul
			className={cn(
				"grid gap-x-10 gap-y-8 sm:grid-cols-2",
				columns === 3 && "lg:grid-cols-3",
				columns === 4 && "lg:grid-cols-4",
				className,
			)}
			{...rest}
		>
			{items.map((item) => (
				<li key={item.title} className="border-t border-line pt-5">
					<h3 className="font-display text-xl">{item.title}</h3>
					<p className="mt-2 text-sm text-ink-muted">{item.text}</p>
				</li>
			))}
		</ul>
	);
}
