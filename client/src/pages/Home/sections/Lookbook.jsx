import { Expand } from "lucide-react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { useRef, useState } from "react";
import MaskReveal from "@/components/MaskReveal/MaskReveal";
import { homeAsset } from "@/content/homeAssets";
import { LOOKBOOK, LOOKBOOK_FILTERS } from "@/content/homeContent";
import useMediaQuery, { REDUCED_MOTION } from "@/Hooks/useMediaQuery";
import { cn } from "@/utils/helpers";
import EditorialPicture from "./parts/EditorialPicture";
import LookbookLightbox from "./parts/LookbookLightbox";

const EASE = [0.22, 1, 0.36, 1];

/**
 * The lookbook: suits as they are worn, in a mosaic that re-flows when filtered by occasion. A tile opens the
 * photograph full screen. Licensed stock photography, credited on every image, until the owner's own shoots arrive.
 */
export default function Lookbook() {
	const reduce = useMediaQuery(REDUCED_MOTION);
	const [filter, setFilter] = useState("all");
	const [open, setOpen] = useState(/** @type {number | null} */ (null));
	const opener = useRef(/** @type {HTMLElement | null} */ (null));
	const shown = LOOKBOOK.filter((l) => filter === "all" || l.occasion === filter);

	return (
		<section aria-labelledby="home-lookbook" className="bg-bg section-y" data-testid="home-lookbook">
			<div className="container-page">
				<div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
					<div className="max-w-2xl">
						<p className="eyebrow">Lookbook</p>
						<h2 id="home-lookbook" className="mt-4 font-display text-display-md font-medium leading-none">
							<MaskReveal>
								Worn, not just <em className="text-[#CDB98F]">made</em>.
							</MaskReveal>
						</h2>
						<p className="mt-5 max-w-md text-base text-ink-muted">
							Suits as they are worn: to work, to the altar, out after dark. Open any look to see it full size.
						</p>
					</div>
					<LayoutGroup id="lookbook-filters">
						<div className="flex flex-wrap gap-2" role="group" aria-label="Filter the lookbook">
							{LOOKBOOK_FILTERS.map((f) => (
								<button
									key={f.key}
									type="button"
									aria-pressed={filter === f.key}
									onClick={() => setFilter(f.key)}
									className={cn(
										"relative isolate h-10 rounded-full border px-5 text-xs font-medium uppercase tracking-[0.14em] transition-colors duration-300",
										filter === f.key
											? "border-transparent text-[#0C0E14]"
											: "border-line text-ink-muted hover:text-ink",
									)}
									data-testid={`home-lookbook-filter-${f.key}`}
								>
									{filter === f.key && (
										<motion.span
											layoutId="lookbook-filter"
											transition={{ type: "spring", stiffness: 420, damping: 34 }}
											className="absolute inset-0 -z-10 rounded-full bg-[#CDB98F]"
										/>
									)}
									{f.label}
								</button>
							))}
						</div>
					</LayoutGroup>
				</div>

				<motion.ul
					layout={!reduce}
					className="mt-12 grid grid-flow-dense auto-rows-[10rem] grid-cols-2 gap-3 sm:auto-rows-[12rem] md:grid-cols-3 lg:auto-rows-[13rem] lg:grid-cols-4 lg:gap-4"
					data-testid="home-lookbook-grid"
				>
					<AnimatePresence mode="popLayout" initial={false}>
						{shown.map((l, i) => (
							<motion.li
								key={l.slot}
								layout={!reduce}
								initial={reduce ? false : { opacity: 0, scale: 0.94 }}
								animate={{ opacity: 1, scale: 1 }}
								exit={reduce ? undefined : { opacity: 0, scale: 0.94 }}
								transition={{ duration: 0.55, ease: EASE, delay: reduce ? 0 : Math.min(i, 8) * 0.03 }}
								className={cn("relative row-span-2", l.feature && "lg:col-span-2")}
							>
								<button
									type="button"
									onClick={(e) => {
										opener.current = e.currentTarget;
										setOpen(i);
									}}
									aria-label={`Open the look: ${l.title}`}
									className="group absolute inset-0 overflow-hidden rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#CDB98F]"
									data-testid={`home-lookbook-item-${l.slot}`}
								>
									<EditorialPicture
										asset={homeAsset(l.slot)}
										sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
										tone="dark"
										captionTop
										className="size-full [&_img]:transition-transform [&_img]:duration-700 [&_img]:ease-out group-hover:[&_img]:scale-[1.06]"
										fallback={<div className="absolute inset-0 bg-[#1C1B1D]" />}
									/>
									<span
										aria-hidden="true"
										className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0C0E14]/85 via-transparent to-transparent opacity-80 transition-opacity duration-500 group-hover:opacity-100"
									/>
									<span className="absolute inset-x-0 bottom-4 flex items-end justify-between gap-3 px-4 text-left text-[#F3EEE4] lg:px-5">
										<span className="transition-transform duration-500 ease-out lg:translate-y-2 lg:group-hover:translate-y-0">
											<span className="block text-2xs uppercase tracking-[0.2em] text-[#CDB98F]">
												{l.occasion}
											</span>
											<span className="mt-1 block font-display text-lg leading-tight lg:text-xl">
												{l.title}
											</span>
										</span>
										<Expand
											aria-hidden="true"
											className="size-4 shrink-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
										/>
									</span>
								</button>
							</motion.li>
						))}
					</AnimatePresence>
				</motion.ul>
				<p className="mt-6 text-xs text-ink-muted">
					Licensed stock photography, credited on each image, standing in for the owner&apos;s own lookbook shoots.
				</p>
			</div>
			<LookbookLightbox items={shown} index={open} onIndex={setOpen} returnFocus={opener} />
		</section>
	);
}
