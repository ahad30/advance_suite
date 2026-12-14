import { cn } from "@/utils/helpers";

/**
 * @typedef {object} EmptyStateProps
 * @property {string} title e.g. "No jackets match these filters"
 * @property {import("react").ReactNode} [message]
 * @property {import("react").ReactNode} [icon]
 * @property {import("react").ReactNode} [action] Usually a Button suggesting what to do next
 * @property {string} [className]
 * @property {string} [data-testid]
 */

/** What to show when a list is empty or a section failed to load, always with a way forward. @param {EmptyStateProps} props */
export default function EmptyState({ title, message, icon, action, className, ...rest }) {
	return (
		<div className={cn("flex flex-col items-center px-6 py-16 text-center", className)} {...rest}>
			{icon && (
				<span aria-hidden="true" className="mb-6 text-brass">
					{icon}
				</span>
			)}
			<p className="font-display text-2xl font-medium">{title}</p>
			{message && <p className="mt-3 max-w-md text-sm text-ink-muted">{message}</p>}
			{action && <div className="mt-8">{action}</div>}
		</div>
	);
}
