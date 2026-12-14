import * as RadixToast from "@radix-ui/react-toast";
import { CircleAlert, CircleCheck, X } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { dismissToast, selectToasts } from "@/features/UI/uiSlice";
import { cn } from "@/utils/helpers";

export const TOAST_DURATION = 5000;

const TONES = {
	neutral: { icon: null, bar: "bg-ink" },
	success: { icon: CircleCheck, bar: "bg-success" },
	danger: { icon: CircleAlert, bar: "bg-danger" },
};

/**
 * Renders the toast queue from the UI slice. Mounted once in App.jsx; raise a toast with `useToast()`.
 * Toasts pause while hovered or focused, can be swiped away, and F8 jumps to them from the keyboard.
 */
export default function Toaster() {
	const toasts = useSelector(selectToasts);
	const dispatch = useDispatch();
	return (
		<RadixToast.Provider duration={TOAST_DURATION} swipeDirection="right">
			{toasts.map((t) => {
				const tone = TONES[t.tone] ?? TONES.neutral;
				const Icon = tone.icon;
				return (
					<RadixToast.Root
						key={t.id}
						type={t.tone === "danger" ? "foreground" : "background"}
						onOpenChange={(open) => !open && dispatch(dismissToast(t.id))}
						className="relative flex items-start gap-3 overflow-hidden bg-surface p-4 pr-10 shadow-2 data-[state=closed]:animate-fade-out data-[state=open]:animate-rise-in data-[swipe=end]:animate-fade-out"
						data-testid="toast"
					>
						<span aria-hidden="true" className={cn("absolute inset-y-0 left-0 w-1", tone.bar)} />
						{Icon && (
							<Icon
								aria-hidden="true"
								className={cn("mt-0.5 size-4 shrink-0", t.tone === "success" ? "text-success" : "text-danger")}
							/>
						)}
						<div className="min-w-0">
							<RadixToast.Title className="text-sm font-medium text-ink">{t.title}</RadixToast.Title>
							{t.description && (
								<RadixToast.Description className="mt-1 text-xs text-ink-muted">
									{t.description}
								</RadixToast.Description>
							)}
						</div>
						<RadixToast.Close
							aria-label="Dismiss"
							className="absolute right-2 top-2 p-1 text-ink-muted hover:text-ink"
						>
							<X aria-hidden="true" className="size-4" />
						</RadixToast.Close>
					</RadixToast.Root>
				);
			})}
			<RadixToast.Viewport className="fixed bottom-4 right-4 z-[100] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2 outline-none" />
		</RadixToast.Provider>
	);
}
