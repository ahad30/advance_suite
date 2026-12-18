import * as Dialog from "@radix-ui/react-dialog";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { homeAsset } from "@/content/homeAssets";
import useMediaQuery, { REDUCED_MOTION } from "@/Hooks/useMediaQuery";
import { cn } from "@/utils/helpers";
import EditorialPicture from "./EditorialPicture";

const control =
	"grid size-12 place-items-center rounded-full border border-white/20 bg-white/[0.06] text-[#F3EEE4] backdrop-blur transition-colors hover:border-[#CDB98F] hover:text-[#CDB98F]";

/**
 * The lookbook, full screen: one photograph at a time, arrows or the arrow keys to move through the current filter,
 * Esc or × to close. Focus is held inside while open and returns to the tile afterwards.
 * @param {{ items: { slot: string, title: string, occasion: string, square?: boolean }[], index: number | null, onIndex: (i: number | null) => void, returnFocus?: import("react").RefObject<HTMLElement | null> }} props
 */
export default function LookbookLightbox({ items, index, onIndex, returnFocus }) {
	const reduce = useMediaQuery(REDUCED_MOTION);
	const [dir, setDir] = useState(1);
	const open = index !== null && items[index] !== undefined;
	const item = open ? items[index] : undefined;
	const step = (by) => {
		if (index === null) return;
		setDir(by);
		onIndex((index + by + items.length) % items.length);
	};

	return (
		<Dialog.Root open={open} onOpenChange={(next) => !next && onIndex(null)}>
			<Dialog.Portal>
				<Dialog.Overlay className="fixed inset-0 z-50 bg-[#05060A]/92 backdrop-blur-md data-[state=closed]:animate-fade-out data-[state=open]:animate-fade-in" />
				<Dialog.Content
					aria-describedby={undefined}
					onCloseAutoFocus={(e) => {
						//? Radix only refocuses its own Trigger, and the tiles open this without one
						e.preventDefault();
						returnFocus?.current?.focus();
					}}
					className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-5 p-4 focus:outline-none data-[state=open]:animate-fade-in sm:p-8"
					onKeyDown={(e) => {
						if (e.key === "ArrowRight") step(1);
						if (e.key === "ArrowLeft") step(-1);
					}}
					data-testid="lookbook-lightbox"
				>
					{item && (
						<>
							<div className="flex w-full max-w-5xl items-center justify-between text-[#F3EEE4]">
								<p className="font-display text-sm text-[#CDB98F]" data-testid="lookbook-counter">
									{String(index + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
								</p>
								<Dialog.Close aria-label="Close" className={control}>
									<X aria-hidden="true" className="size-5" />
								</Dialog.Close>
							</div>
							<div className="relative flex min-h-0 w-full max-w-5xl flex-1 items-center justify-center">
								<AnimatePresence mode="popLayout" initial={false} custom={dir}>
									<motion.div
										key={item.slot}
										custom={dir}
										initial={reduce ? false : { opacity: 0, x: dir * 60, scale: 0.97 }}
										animate={{ opacity: 1, x: 0, scale: 1 }}
										exit={reduce ? undefined : { opacity: 0, x: dir * -60, scale: 0.97 }}
										transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
										className={cn(
											"h-full max-h-[70svh] overflow-hidden rounded-xl",
											item.square ? "aspect-square" : "aspect-[2/3]",
										)}
									>
										<EditorialPicture
											asset={homeAsset(item.slot)}
											sizes="(min-width: 1024px) 40vw, 90vw"
											tone="dark"
											className="size-full"
											fallback={<div className="absolute inset-0 bg-[#1C1B1D]" />}
										/>
									</motion.div>
								</AnimatePresence>
							</div>
							<div className="flex w-full max-w-5xl items-center justify-between gap-4 text-[#F3EEE4]">
								<button
									type="button"
									aria-label="Previous look"
									className={control}
									onClick={() => step(-1)}
									data-testid="lookbook-prev"
								>
									<ArrowLeft aria-hidden="true" className="size-5" />
								</button>
								<div className="text-center">
									<Dialog.Title className="font-display text-2xl leading-tight">{item.title}</Dialog.Title>
									<p className="mt-1 text-2xs uppercase tracking-[0.2em] text-[#F3EEE4]/60">{item.occasion}</p>
								</div>
								<button
									type="button"
									aria-label="Next look"
									className={control}
									onClick={() => step(1)}
									data-testid="lookbook-next"
								>
									<ArrowRight aria-hidden="true" className="size-5" />
								</button>
							</div>
						</>
					)}
				</Dialog.Content>
			</Dialog.Portal>
		</Dialog.Root>
	);
}
