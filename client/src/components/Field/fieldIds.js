/**
 * The aria-describedby value for a control inside <Field>: the error when there is one, otherwise the hint.
 * @param {string} id
 * @param {{ hint?: string, error?: string }} parts
 * @returns {string | undefined}
 */
export const describedBy = (id, { hint, error }) => (error ? `${id}-error` : hint ? `${id}-hint` : undefined);

export const CONTROL_CLASSES =
	"h-12 w-full border border-line bg-bg px-4 text-sm text-ink placeholder:text-ink-muted transition-colors duration-150 hover:border-ink-muted focus-visible:border-ink focus-visible:outline-none aria-[invalid=true]:border-danger disabled:opacity-50";
