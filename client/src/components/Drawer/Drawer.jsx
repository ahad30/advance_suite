import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { cn } from "@/utils/helpers";

/**
 * @typedef {object} DrawerProps
 * @property {string} title Announced when the drawer opens
 * @property {boolean} [hideTitle] Keep the title for screen readers but do not show it
 * @property {"left" | "right"} [side]
 * @property {"md" | "full"} [size] "full" covers the whole screen, as the mobile menu does
 * @property {boolean} [open] Controlled open state; pair with onOpenChange
 * @property {(open: boolean) => void} [onOpenChange]
 * @property {import("react").ReactElement} [trigger] The button that opens it; focus returns there on close
 * @property {import("react").ReactNode} [footer] Pinned to the bottom, e.g. a checkout button
 * @property {string} [data-testid]
 * @property {import("react").ReactNode} children
 */

/**
 * A panel that slides in from the side: the mobile menu now, the cart and filters later.
 * Same focus behaviour as Modal: trapped inside, Esc closes, focus returns to the trigger.
 * @param {DrawerProps} props
 */
export default function Drawer({
	title,
	hideTitle = false,
	side = "right",
	size = "md",
	open,
	onOpenChange,
	trigger,
	footer,
	children,
	...rest
}) {
	return (
		<Dialog.Root open={open} onOpenChange={onOpenChange}>
			{trigger && <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>}
			<Dialog.Portal>
				<Dialog.Overlay className="fixed inset-0 z-50 bg-black/70 backdrop-blur-[2px] data-[state=closed]:animate-fade-out data-[state=open]:animate-fade-in" />
				<Dialog.Content
					aria-describedby={undefined}
					className={cn(
						"fixed inset-y-0 z-50 isolate flex flex-col overflow-hidden bg-bg shadow-2 focus:outline-none",
						size === "full" ? "w-full" : "w-[min(28rem,100%-3rem)]",
						side === "right"
							? "right-0 data-[state=closed]:animate-slide-out-right data-[state=open]:animate-slide-in-right"
							: "left-0 data-[state=closed]:animate-slide-out-left data-[state=open]:animate-slide-in-left",
					)}
					{...rest}
				>
					<div
						className={cn(
							"flex h-16 shrink-0 items-center justify-between px-6",
							!hideTitle && "border-b border-line",
						)}
					>
						<Dialog.Title className={cn("font-display text-2xl font-medium", hideTitle && "sr-only")}>
							{title}
						</Dialog.Title>
						<Dialog.Close
							aria-label="Close"
							className="-mr-2 ml-auto p-2 text-ink-muted transition-colors hover:text-ink"
						>
							<X aria-hidden="true" className="size-5" />
						</Dialog.Close>
					</div>
					<div className="flex-1 overflow-y-auto overscroll-contain">{children}</div>
					{footer && <div className="shrink-0 border-t border-line p-6">{footer}</div>}
				</Dialog.Content>
			</Dialog.Portal>
		</Dialog.Root>
	);
}
