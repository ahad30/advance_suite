import { forwardRef, useId } from "react";
import Field from "@/components/Field/Field";
import { CONTROL_CLASSES, describedBy } from "@/components/Field/fieldIds";
import { cn } from "@/utils/helpers";

/**
 * @typedef {object} InputProps
 * @property {string} label
 * @property {string} [hint]
 * @property {string} [error] Shown under the field and announced; marks the input invalid
 * @property {string} [className] Applied to the wrapper
 */

/**
 * A labelled text input. Extra props (type, name, autoComplete, value, onChange…) go to the <input>.
 * @type {import("react").ForwardRefExoticComponent<InputProps & import("react").InputHTMLAttributes<HTMLInputElement> & import("react").RefAttributes<HTMLInputElement>>}
 */
const Input = forwardRef(function Input({ label, hint, error, className, id, required, ...rest }, ref) {
	const autoId = useId();
	const inputId = id ?? autoId;
	return (
		<Field id={inputId} label={label} hint={hint} error={error} required={required} className={className}>
			<input
				ref={ref}
				id={inputId}
				required={required}
				aria-invalid={error ? true : undefined}
				aria-describedby={describedBy(inputId, { hint, error })}
				className={cn(CONTROL_CLASSES)}
				{...rest}
			/>
		</Field>
	);
});

export default Input;
