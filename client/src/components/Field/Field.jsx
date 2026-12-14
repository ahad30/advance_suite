import { cn } from "@/utils/helpers";

/**
 * @typedef {object} FieldProps
 * @property {string} id The control's id; hint and error ids are derived from it
 * @property {string} label
 * @property {string} [hint]
 * @property {string} [error]
 * @property {boolean} [required]
 * @property {string} [className]
 * @property {import("react").ReactNode} children The control itself
 */

/** Label, hint and error text around a form control; the control reads its describedby ids from `fieldIds`. */
export default function Field({ id, label, hint, error, required, className, children }) {
	return (
		<div className={cn("flex flex-col gap-2", className)}>
			<label htmlFor={id} className="text-xs font-medium uppercase tracking-[0.12em] text-ink">
				{label}
				{required && (
					<span aria-hidden="true" className="ml-1 text-accent">
						*
					</span>
				)}
			</label>
			{children}
			{hint && !error && (
				<p id={`${id}-hint`} className="text-xs text-ink-muted">
					{hint}
				</p>
			)}
			{error && (
				<p id={`${id}-error`} role="alert" className="text-xs text-danger">
					{error}
				</p>
			)}
		</div>
	);
}
