import { useId } from "react";
import ClothPattern from "@/features/Studio/ClothPattern";
import { weaveFromLabel } from "@/features/Studio/colour";
import { cn } from "@/utils/helpers";

/**
 * @typedef {object} ShowroomPickerProps
 * @property {import("@/features/Catalog/catalogApi").Fabric[]} fabrics
 * @property {string | undefined} selected slug
 * @property {(slug: string) => void} onSelect
 * @property {boolean} loading
 * @property {boolean} error
 * @property {() => void} onRetry
 * @property {string} [className]
 * @property {string} [area] test-id prefix, e.g. "hero" or "atelier"
 * @property {"light" | "dark"} [tone] the background it sits on
 */

/** One swatch disc, drawn with the cloth's weave. */
function Swatch({ fabric }) {
	const uid = useId().replace(/:/g, "");
	return (
		<svg viewBox="0 0 40 40" className="size-full" aria-hidden="true" focusable="false">
			<defs>
				<ClothPattern id={`${uid}-s`} weave={weaveFromLabel(fabric.weave)} base={fabric.colorHex} />
				<radialGradient id={`${uid}-g`} cx="0.35" cy="0.3" r="0.8">
					<stop offset="0" stopColor="#fff" stopOpacity="0.18" />
					<stop offset="1" stopColor="#000" stopOpacity="0.22" />
				</radialGradient>
			</defs>
			<circle cx="20" cy="20" r="20" fill={`url(#${uid}-s)`} />
			<circle cx="20" cy="20" r="20" fill={`url(#${uid}-g)`} />
		</svg>
	);
}

/**
 * The showroom's cloth choice: six swatches as a radio group, with the chosen cloth's name and details.
 * @param {ShowroomPickerProps} props
 */
export default function ShowroomPicker({
	fabrics,
	selected,
	onSelect,
	loading,
	error,
	onRetry,
	className,
	area = "hero",
	tone = "light",
}) {
	const name = useId();
	const dark = tone === "dark";
	const current = fabrics.find((f) => f.slug === selected) ?? fabrics[0];

	if (error) {
		return (
			<div
				className={cn("border-l border-sale/60 pl-4 text-sm", className)}
				data-testid={`${area}-showroom-error`}
				role="status"
			>
				<p className={dark ? "text-[#F3EEE4]" : "text-ink"}>The fabric library could not be loaded.</p>
				<button type="button" onClick={onRetry} className="link-underline mt-2 text-xs uppercase tracking-[0.14em]">
					Try again
				</button>
			</div>
		);
	}

	if (loading) {
		return (
			<div className={className} data-testid={`${area}-showroom-loading`} aria-busy="true">
				<span className="sr-only" role="status">
					Loading cloths
				</span>
				<div className="flex gap-3">
					{Array.from({ length: 6 }, (_, i) => (
						<span
							key={i}
							className={cn("size-11 animate-pulse rounded-full", dark ? "bg-white/10" : "bg-surface-2")}
						/>
					))}
				</div>
				<div className={cn("mt-4 h-4 w-48 animate-pulse", dark ? "bg-white/10" : "bg-surface-2")} />
			</div>
		);
	}

	if (!current) {
		return (
			<p
				className={cn("text-sm", dark ? "text-[#F3EEE4]/70" : "text-ink-muted", className)}
				data-testid={`${area}-showroom-empty`}
			>
				No cloths are ready for the Studio yet. The Studio opens with its standard navy.
			</p>
		);
	}

	return (
		<div className={className} data-testid={`${area}-showroom`}>
			<fieldset>
				<legend className={cn("text-2xs uppercase tracking-[0.18em]", dark ? "text-[#F3EEE4]/60" : "text-ink-muted")}>
					Choose a cloth
				</legend>
				<div role="radiogroup" className="mt-3 flex flex-wrap gap-2.5 sm:gap-3">
					{fabrics.map((fabric) => {
						const checked = fabric.slug === current.slug;
						return (
							<label
								key={fabric.slug}
								className={cn(
									"relative grid size-11 cursor-pointer place-items-center rounded-full transition-transform duration-300 ease-out",
									"hover:scale-105 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-4",
									dark ? "has-[:focus-visible]:outline-[#CDB98F]" : "has-[:focus-visible]:outline-accent",
									checked
										? cn(
												"ring-1 ring-brass ring-offset-[3px]",
												dark ? "ring-offset-[#131417]" : "ring-offset-bg",
											)
										: cn("ring-1", dark ? "ring-white/15" : "ring-black/10"),
								)}
								data-testid={`${area}-swatch-${fabric.slug}`}
								data-checked={checked}
							>
								<input
									type="radio"
									name={name}
									value={fabric.slug}
									checked={checked}
									onChange={() => onSelect(fabric.slug)}
									className="sr-only"
									aria-label={fabric.name}
								/>
								<span className="size-full overflow-hidden rounded-full">
									<Swatch fabric={fabric} />
								</span>
							</label>
						);
					})}
				</div>
			</fieldset>
			<div className="mt-3 min-h-[3.25rem] lg:mt-4" aria-live="polite" data-testid={`${area}-showroom-selected`}>
				<p className={cn("font-display text-xl leading-tight", dark ? "text-[#F3EEE4]" : "text-ink")}>{current.name}</p>
				<p className={cn("mt-1 text-xs", dark ? "text-[#F3EEE4]/65" : "text-ink-muted")}>
					{[current.composition, `${current.weightGsm} g/m²`, current.season].filter(Boolean).join(" · ")}
				</p>
			</div>
		</div>
	);
}
