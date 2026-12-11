export type FieldErrors = Record<string, string[]>;

export interface AppErrorInit {
	message: string;
	errors?: FieldErrors;
	//? machine-readable details for the client, e.g. which cart lines ran out of stock
	details?: unknown;
	//? logged on 5xx, never sent to the client
	internal?: string;
}

//* Every error the API sends has the shape { success: false, message, errors?, details? }
export class AppError extends Error {
	statusCode: number;
	errors?: FieldErrors;
	details?: unknown;
	internal?: string;

	constructor(statusCode: number, init: AppErrorInit) {
		super(init.message);
		this.name = this.constructor.name;
		this.statusCode = statusCode;
		this.errors = init.errors;
		this.details = init.details;
		this.internal = init.internal;
	}
}

export class ValidationError extends AppError {
	constructor(init: AppErrorInit) {
		super(422, init);
	}
}

export class BadRequestError extends AppError {
	constructor(init: AppErrorInit) {
		super(400, init);
	}
}

export class UnauthorizedError extends AppError {
	constructor(init: AppErrorInit) {
		super(401, init);
	}
}

export class ForbiddenError extends AppError {
	constructor(init: AppErrorInit) {
		super(403, init);
	}
}

export class NotFoundError extends AppError {
	constructor(init: AppErrorInit) {
		super(404, init);
	}
}

export class ConflictError extends AppError {
	constructor(init: AppErrorInit) {
		super(409, init);
	}
}

export class TooManyRequestsError extends AppError {
	constructor(init: AppErrorInit) {
		super(429, init);
	}
}

export class NotImplementedError extends AppError {
	constructor(init: AppErrorInit) {
		super(501, init);
	}
}

export class InternalError extends AppError {
	constructor(init: AppErrorInit) {
		super(500, init);
	}
}

/** "Email is required (and 2 more errors)": one line for a toast, with every message still in `errors`. */
export const summarizeFieldErrors = (errors: FieldErrors): string => {
	const all = Object.values(errors).flat();
	if (all.length === 0) return "The given data was invalid.";
	const rest = all.length - 1;
	return rest > 0 ? `${all[0]} (and ${rest} more error${rest > 1 ? "s" : ""})` : all[0];
};

export const fieldError = (field: string, message: string): ValidationError => {
	const errors = { [field]: [message] };
	return new ValidationError({ message: summarizeFieldErrors(errors), errors });
};

/** Maps anything thrown inside a request to an AppError; unknown errors become a 500 with a generic message. */
export function normalizeError(err: unknown): AppError {
	if (err instanceof AppError) return err;
	const e = err as { name?: string; type?: string; message?: string };

	if (e?.type === "entity.parse.failed") {
		return new BadRequestError({ message: "Request body is not valid JSON." });
	}
	if (e?.type === "entity.too.large") {
		return new AppError(413, { message: "Request body is too large." });
	}
	if (e?.name === "SequelizeUniqueConstraintError") {
		return new ConflictError({ message: "A record with these values already exists." });
	}
	if (e?.name === "SequelizeForeignKeyConstraintError") {
		return new BadRequestError({ message: "This record is linked to other records and cannot be changed." });
	}
	return new InternalError({ message: "Something went wrong", internal: e?.message });
}
