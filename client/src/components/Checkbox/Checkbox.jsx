import * as RadixCheckbox from "@radix-ui/react-checkbox";
import { Check } from "lucide-react";
import { useId } from "react";
import { cn } from "@/utils/helpers";

/**
 * @typedef {object} CheckboxProps
 * @property {import("react").ReactNode} label
 * @property {boolean} [checked]
 * @property {(checked: boolean) => void} [onCheckedChange]
 * @property {boolean} [defaultChecked]
 * @property {boolean} [disabled]
 * @property {string} [name]
 * @property {string} [className]
 * @property {string} [data-testid]
 */

/** A labelled checkbox; clicking the label toggles it. @param {CheckboxProps} props */
export default function Checkbox({ label, checked, onCheckedChange, className, ...rest }) {
	const id = useId();
	return (
		<div className={cn("flex items-center gap-3", className)}>
			<RadixCheckbox.Root
				id={id}
				checked={checked}
				onCheckedChange={(v) => onCheckedChange?.(v === true)}
				className="flex size-5 shrink-0 items-center justify-center border border-ink-muted bg-bg transition-colors duration-150 hover:border-ink data-[state=checked]:border-ink data-[state=checked]:bg-ink data-[disabled]:opacity-50"
				{...rest}
			>
				<RadixCheckbox.Indicator>
					<Check aria-hidden="true" className="size-3.5 text-bg" strokeWidth={3} />
				</RadixCheckbox.Indicator>
			</RadixCheckbox.Root>
			<label htmlFor={id} className="cursor-pointer select-none text-sm text-ink">
				{label}
			</label>
		</div>
	);
}
