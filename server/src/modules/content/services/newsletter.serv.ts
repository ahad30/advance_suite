import { NewsletterSubscriberModel } from "@models/index";
import { validate } from "@utils/validation/validate";
import { UniqueConstraintError } from "sequelize";
import { z } from "zod";

export const NEWSLETTER_SOURCES = ["home", "journal"] as const;

export const subscribeSchema = z.object({
	email: z
		.string({ error: "Enter a valid email address" })
		.trim()
		.toLowerCase()
		.max(160, "Email is too long")
		.pipe(z.email("Enter a valid email address")),
	source: z.enum(NEWSLETTER_SOURCES).optional(),
});

/**
 * POST /newsletter. Adds the address, or turns a lapsed one back on. A new, existing or lapsed address all get the same
 * answer, so the form cannot be used to find out who is subscribed.
 */
async function subscribe(body: unknown): Promise<void> {
	const { email, source } = validate(subscribeSchema, body);
	const existing = await NewsletterSubscriberModel.findOne({ where: { email } });
	if (existing) {
		if (existing.unsubscribedAt) await existing.update({ unsubscribedAt: null });
		return;
	}
	try {
		await NewsletterSubscriberModel.create({ email, source: source ?? null, confirmedAt: null, unsubscribedAt: null });
	} catch (err) {
		//? two sign-ups for one address at the same moment: the unique index keeps one row, and that is the outcome wanted
		if (!(err instanceof UniqueConstraintError)) throw err;
	}
}

export const NewsletterServ = { subscribe };
