import * as RadixAccordion from "@radix-ui/react-accordion";
import { Plus } from "lucide-react";
import { cn } from "@/utils/helpers";

/** @typedef {{ value: string, title: import("react").ReactNode, content: import("react").ReactNode }} AccordionItem */

/**
 * @typedef {object} AccordionProps
 * @property {AccordionItem[]} items
 * @property {"single" | "multiple"} [type] single: opening one closes the others
 * @property {string | string[]} [defaultValue] Open on first render
 * @property {string} [className]
 */

/**
 * Stacked sections that open and close: product details, the FAQ, the mobile menu.
 * Each header is a button with aria-expanded; arrow keys, Home and End move between headers.
 * @param {AccordionProps} props
 */
export default function Accordion({ items, type = "single", defaultValue, className }) {
	const rootProps =
		type === "single"
			? { type: "single", collapsible: true, defaultValue: /** @type {string} */ (defaultValue) }
			: { type: "multiple", defaultValue: /** @type {string[]} */ (defaultValue) };
	return (
		<RadixAccordion.Root {...rootProps} className={cn("border-t border-line", className)}>
			{items.map((item) => (
				<RadixAccordion.Item key={item.value} value={item.value} className="border-b border-line">
					<RadixAccordion.Header>
						<RadixAccordion.Trigger
							className="group flex w-full items-center justify-between gap-4 py-5 text-left text-sm font-medium uppercase tracking-[0.12em]"
							data-testid={`accordion-trigger-${item.value}`}
						>
							{item.title}
							<Plus
								aria-hidden="true"
								className="size-4 shrink-0 transition-transform duration-300 ease-out group-data-[state=open]:rotate-45"
							/>
						</RadixAccordion.Trigger>
					</RadixAccordion.Header>
					<RadixAccordion.Content className="overflow-hidden text-sm text-ink-muted data-[state=closed]:animate-fade-out data-[state=open]:animate-fade-in">
						<div className="pb-6">{item.content}</div>
					</RadixAccordion.Content>
				</RadixAccordion.Item>
			))}
		</RadixAccordion.Root>
	);
}
