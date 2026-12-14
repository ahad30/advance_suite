import * as RadixTabs from "@radix-ui/react-tabs";
import { cn } from "@/utils/helpers";

/** @typedef {{ value: string, label: import("react").ReactNode, content: import("react").ReactNode }} TabItem */

/**
 * @typedef {object} TabsProps
 * @property {TabItem[]} items
 * @property {string} label Names the tab list for screen readers, e.g. "Product details"
 * @property {string} [defaultValue] Defaults to the first tab
 * @property {string} [className]
 */

/**
 * Tabs: Left/Right arrows (and Home/End) move between tabs, and only the active panel is shown.
 * @param {TabsProps} props
 */
export default function Tabs({ items, label, defaultValue, className }) {
	return (
		<RadixTabs.Root defaultValue={defaultValue ?? items[0]?.value} className={className}>
			<RadixTabs.List aria-label={label} className="flex gap-8 overflow-x-auto border-b border-line">
				{items.map((t) => (
					<RadixTabs.Trigger
						key={t.value}
						value={t.value}
						className="-mb-px shrink-0 border-b-2 border-transparent py-4 text-xs font-medium uppercase tracking-[0.14em] text-ink-muted transition-colors hover:text-ink data-[state=active]:border-ink data-[state=active]:text-ink"
						data-testid={`tab-${t.value}`}
					>
						{t.label}
					</RadixTabs.Trigger>
				))}
			</RadixTabs.List>
			{items.map((t) => (
				<RadixTabs.Content
					key={t.value}
					value={t.value}
					className={cn("pt-6 text-sm text-ink-muted focus-visible:outline-offset-4")}
				>
					{t.content}
				</RadixTabs.Content>
			))}
		</RadixTabs.Root>
	);
}
