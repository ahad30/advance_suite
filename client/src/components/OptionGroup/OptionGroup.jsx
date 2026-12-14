import { useId } from "react";
import { cn } from "@/utils/helpers";

/**
 * @typedef {object} Option
 * @property {string | number} key
 * @property {string} label
 * @property {string} [note]
 */

/**
 * @typedef {object} OptionGroupProps
 * @property {string} legend
 * @property {Option[]} options
 * @property {string | number} value
 * @property {(key: any) => void} onChange
 * @property {string} testId data-testid prefix; each option gets `${testId}-${key}`
 * @property {(option: Option, selected: boolean) => import("react").ReactNode} [visual] Optional swatch or drawing
 * @property {string} [className] Grid classes for the options
 * @property {boolean} [hideLegend]
 */

/**
 * A set of choice cards backed by native radio buttons: arrow keys move between them and screen readers announce
 * the group, the choice and its note.
 * @param {OptionGroupProps} props
 */
export default function OptionGroup({ legend, options, value, onChange, testId, visual, className, hideLegend }) {
	const name = useId();
	return (
		<fieldset className="min-w-0">
			<legend className={cn("mb-3 text-xs font-medium uppercase tracking-[0.12em] text-ink", hideLegend && "sr-only")}>
				{legend}
			</legend>
			<div className={cn("grid grid-cols-2 gap-2 sm:grid-cols-3", className)}>
				{options.map((o) => {
					const selected = o.key === value;
					const id = `${name}-${o.key}`;
					return (
						<div key={o.key} className="relative">
							<input
								type="radio"
								id={id}
								name={name}
								value={String(o.key)}
								checked={selected}
								onChange={() => onChange(o.key)}
								className="peer sr-only"
								data-testid={`${testId}-${o.key}`}
							/>
							<label
								htmlFor={id}
								className={cn(
									"flex h-full cursor-pointer flex-col gap-2 border p-3 text-left transition-[border-color,box-shadow] duration-200",
									"peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink",
									selected
										? "border-ink shadow-[inset_0_0_0_1px_rgb(var(--color-ink))]"
										: "border-line hover:border-ink-muted",
								)}
							>
								{visual?.(o, selected)}
								<span className="text-sm font-medium text-ink">{o.label}</span>
								{o.note && <span className="text-xs leading-snug text-ink-muted">{o.note}</span>}
							</label>
						</div>
					);
				})}
			</div>
		</fieldset>
	);
}
