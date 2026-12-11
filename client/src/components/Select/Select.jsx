import { ChevronDown } from "lucide-react";
import { forwardRef, useId } from "react";
import Field from "@/components/Field/Field";
import { CONTROL_CLASSES, describedBy } from "@/components/Field/fieldIds";
import { cn } from "@/utils/helpers";

/**
 * @typedef {object} SelectProps
 * @property {string} label
 * @property {{ value: string, label: string }[]} options
 * @property {string} [placeholder] An empty first option, e.g. "Choose a country"
 * @property {string} [hint]
 * @property {string} [error]
 * @property {string} [className] Applied to the wrapper
 */

/**
 * A labelled native <select>: native so it works with the phone's own picker and every screen reader.
 * @type {import("react").ForwardRefExoticComponent<SelectProps & import("react").SelectHTMLAttributes<HTMLSelectElement> & import("react").RefAttributes<HTMLSelectElement>>}
 */
const Select = forwardRef(function Select({ label, options, placeholder, hint, error, className, id, required, ...rest }, ref) {
	const autoId = useId();
	const selectId = id ?? autoId;
	return (
		<Field id={selectId} label={label} hint={hint} error={error} required={required} className={className}>
			<div className="relative">
				<select
					ref={ref}
					id={selectId}
					required={required}
					aria-invalid={error ? true : undefined}
					aria-describedby={describedBy(selectId, { hint, error })}
					className={cn(CONTROL_CLASSES, "appearance-none pr-10")}
					{...rest}
				>
					{placeholder !== undefined && <option value="">{placeholder}</option>}
					{options.map((o) => (
						<option key={o.value} value={o.value}>
							{o.label}
						</option>
					))}
				</select>
				<ChevronDown
					aria-hidden="true"
					className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-ink-muted"
				/>
			</div>
		</Field>
	);
});

export default Select;
