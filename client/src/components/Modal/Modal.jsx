import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { cn } from "@/utils/helpers";

/**
 * @typedef {object} ModalProps
 * @property {string} title Announced when the modal opens
 * @property {import("react").ReactNode} [description] Optional subtitle, also announced
 * @property {boolean} [open] Controlled open state; pair with onOpenChange
 * @property {(open: boolean) => void} [onOpenChange]
 * @property {import("react").ReactElement} [trigger] The button that opens it; focus returns there on close
 * @property {"md" | "lg"} [size]
 * @property {string} [data-testid]
 * @property {import("react").ReactNode} children
 */

/**
 * A centred dialog. Focus moves inside and cannot leave with Tab, Esc or the × closes it,
 * the page behind stops scrolling, and focus returns to the trigger afterwards.
 * @param {ModalProps} props
 */
export default function Modal({ title, description, open, onOpenChange, trigger, size = "md", children, ...rest }) {
	//? without a description Radix warns unless aria-describedby is explicitly cleared
	const describedBy = description ? {} : { "aria-describedby": undefined };
	return (
		<Dialog.Root open={open} onOpenChange={onOpenChange}>
			{trigger && <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>}
			<Dialog.Portal>
				<Dialog.Overlay className="fixed inset-0 z-50 bg-black/70 backdrop-blur-[2px] data-[state=closed]:animate-fade-out data-[state=open]:animate-fade-in" />
				<Dialog.Content
					className={cn(
						"fixed left-1/2 top-1/2 z-50 max-h-[90dvh] w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 overflow-y-auto bg-bg p-6 shadow-2 focus:outline-none data-[state=closed]:animate-fade-out data-[state=open]:animate-fade-in md:p-10",
						size === "md" ? "max-w-lg" : "max-w-3xl",
					)}
					{...describedBy}
					{...rest}
				>
					<div className="mb-6 flex items-start justify-between gap-6">
						<div>
							<Dialog.Title className="font-display text-3xl font-medium">{title}</Dialog.Title>
							{description && (
								<Dialog.Description className="mt-2 text-sm text-ink-muted">{description}</Dialog.Description>
							)}
						</div>
						<Dialog.Close
							aria-label="Close"
							className="-mr-2 -mt-2 p-2 text-ink-muted transition-colors hover:text-ink"
						>
							<X aria-hidden="true" className="size-5" />
						</Dialog.Close>
					</div>
					{children}
				</Dialog.Content>
			</Dialog.Portal>
		</Dialog.Root>
	);
}
