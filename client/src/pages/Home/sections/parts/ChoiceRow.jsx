import { useId } from "react";
import { cn } from "@/utils/helpers";

/**
 * @typedef {object} ChoiceRowProps
 * @property {string} legend
 * @property {{ key: string, label: string, hex?: string }[]} options with `hex`, each option shows a colour dot
 * @property {string} value
 * @property {(key: string) => void} onChange
 * @property {"light" | "dark"} [tone]
 * @property {string} testId prefix; each option is `${testId}-${key}`
 */

/**
 * A row of choices as a radio group, drawn as quiet square buttons.
 * @param {ChoiceRowProps} props
 */
export default function ChoiceRow({ legend, options, value, onChange, tone = "light", testId }) {
	const name = useId();
	const dark = tone === "dark";
	return (
		<fieldset>
			<legend className={cn("text-2xs uppercase tracking-[0.18em]", dark ? "text-[#F3EEE4]/60" : "text-ink-muted")}>
				{legend}
			</legend>
			<div role="radiogroup" className="mt-3 flex flex-wrap gap-2">
				{options.map((option) => {
					const checked = option.key === value;
					return (
						<label
							key={option.key}
							className={cn(
								"inline-flex min-h-11 cursor-pointer items-center gap-2 border px-4 text-xs uppercase tracking-[0.12em] transition-colors duration-150",
								"has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2",
								dark
									? cn(
											"has-[:focus-visible]:outline-[#CDB98F]",
											checked
												? "border-[#CDB98F] text-[#F3EEE4]"
												: "border-white/15 text-[#F3EEE4]/65 hover:border-white/40",
										)
									: cn(
											"has-[:focus-visible]:outline-accent",
											checked ? "border-ink text-ink" : "border-line text-ink-muted hover:border-ink/40",
										),
							)}
							data-testid={`${testId}-${option.key}`}
							data-checked={checked}
						>
							<input
								type="radio"
								name={name}
								value={option.key}
								checked={checked}
								onChange={() => onChange(option.key)}
								className="sr-only"
							/>
							{option.hex && (
								<span
									aria-hidden="true"
									className="size-3.5 rounded-full ring-1 ring-black/20"
									style={{ backgroundColor: option.hex }}
								/>
							)}
							{option.label}
						</label>
					);
				})}
			</div>
		</fieldset>
	);
}
