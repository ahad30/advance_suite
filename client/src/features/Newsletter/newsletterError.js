/**
 * The sentence to show when a sign-up fails: the field error from a 422, the server's message for a 429, or a fallback.
 * @param {unknown} error an RTK Query error
 * @returns {string}
 */
export function newsletterError(error) {
	const data = /** @type {{ data?: { message?: string, errors?: Record<string, string[]> } }} */ (error)?.data;
	return data?.errors?.email?.[0] ?? data?.message ?? "Something went wrong. Please try again in a moment.";
}
