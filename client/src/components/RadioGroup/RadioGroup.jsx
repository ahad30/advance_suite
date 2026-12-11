import * as RadixRadio from "@radix-ui/react-radio-group";
import { useId } from "react";
import { cn } from "@/utils/helpers";

/**
 * @typedef {object} RadioOption
 * @property {string} value
 * @property {import("react").ReactNode} label
 * @property {import("react").ReactNode} [description]
 * @property {boolean} [disabled]
 */

/**
 * @typedef {object} RadioGroupProps
 * @property {string} legend Names the group for screen readers
 * @property {RadioOption[]} options
 * @property {string} [value]
 * @property {(value: string) => void} [onValueChange]
 * @property {string} [defaultValue]
 * @property {string} [name]
 * @property {"vertical" | "horizontal"} [orientation]
 * @property {string} [className]
 */

/** A labelled group of radio buttons; arrow keys move between options. @param {RadioGroupProps} props */
export default function RadioGroup({ legend, options, orientation = "vertical", className, ...rest }) {
	const baseId = useId();
	return (
		<fieldset className={className}>
			<legend className="mb-3 text-xs font-medium uppercase tracking-[0.12em] text-ink">{legend}</legend>
			<RadixRadio.Root
				orientation={orientation}
				className={cn("flex gap-3", orientation === "vertical" ? "flex-col" : "flex-row flex-wrap")}
				{...rest}
			>
				{options.map((o) => {
					const id = `${baseId}-${o.value}`;
					return (
						<div key={o.value} className="flex items-start gap-3">
							<RadixRadio.Item
								id={id}
								value={o.value}
								disabled={o.disabled}
								className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border border-ink-muted bg-bg transition-colors duration-150 hover:border-ink data-[state=checked]:border-ink data-[disabled]:opacity-50"
							>
								<RadixRadio.Indicator className="size-2.5 rounded-full bg-ink" />
							</RadixRadio.Item>
							<label htmlFor={id} className="cursor-pointer select-none text-sm text-ink">
								{o.label}
								{o.description && <span className="mt-0.5 block text-xs text-ink-muted">{o.description}</span>}
							</label>
						</div>
					);
				})}
			</RadixRadio.Root>
		</fieldset>
	);
}
