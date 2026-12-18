import * as RadixTooltip from "@radix-ui/react-tooltip";

/**
 * A short hint shown on hover and on keyboard focus. The trigger must be focusable (a button or link).
 * Needs <TooltipProvider> above it, which App.jsx provides.
 * @param {{ content: import("react").ReactNode, side?: "top" | "right" | "bottom" | "left", children: import("react").ReactElement }} props
 */
export default function Tooltip({ content, side = "top", children }) {
	return (
		<RadixTooltip.Root>
			<RadixTooltip.Trigger asChild>{children}</RadixTooltip.Trigger>
			<RadixTooltip.Portal>
				<RadixTooltip.Content
					side={side}
					sideOffset={6}
					className="z-50 max-w-xs border border-line bg-panel px-3 py-2 text-xs text-ink shadow-2 data-[state=closed]:animate-fade-out data-[state=delayed-open]:animate-fade-in"
				>
					{content}
					<RadixTooltip.Arrow className="fill-ink" />
				</RadixTooltip.Content>
			</RadixTooltip.Portal>
		</RadixTooltip.Root>
	);
}

export const TooltipProvider = RadixTooltip.Provider;
