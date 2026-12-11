import { type z } from "zod";
import { summarizeFieldErrors, ValidationError, type FieldErrors } from "@utils/shared/app-errors";

/**
 * Parses `input` with `schema`, or throws a 422 whose `errors` maps each field path ("shippingAddress.city") to its messages.
 * @returns the parsed, typed value
 */
export function validate<S extends z.ZodType>(schema: S, input: unknown, message?: string): z.output<S> {
	const result = schema.safeParse(input ?? {});
	if (result.success) return result.data;
	const errors: FieldErrors = {};
	for (const issue of result.error.issues) {
		const key = issue.path.length ? issue.path.join(".") : "input";
		(errors[key] ??= []).push(issue.message);
	}
	throw new ValidationError({ message: message ?? summarizeFieldErrors(errors), errors });
}
