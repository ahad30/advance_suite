import sequelize from "@libs/db/connection";
import { BulkOrderInquiryModel, QuotationLineModel, QuotationModel } from "@models/index";
import { loadWholesaleRules } from "@modules/wholesale/rules";
import { ConflictError, NotFoundError, ValidationError } from "@utils/shared/app-errors";
import type { InquiryStatus } from "@utils/shared/constants";
import { quoteTotals } from "@utils/shared/quote-math";
import { validate } from "@utils/validation/validate";
import { type Transaction, UniqueConstraintError } from "sequelize";
import { z } from "zod";
import { findInquiry, ownerEvent } from "./pipeline.serv";

const MAX_LINES = 30;
//? statuses a quotation moves the inquiry out of; later stages (negotiating, won, lost) are the owner's call
const BEFORE_QUOTING: InquiryStatus[] = ["new", "qualified"];
const BEFORE_QUOTED: InquiryStatus[] = ["new", "qualified", "quoting"];

const lineSchema = z.object({
	description: z.string({ error: "Describe the line" }).trim().min(1, "Describe the line").max(300, "Description is too long"),
	quantity: z.coerce.number().int("Whole pieces only").min(1, "At least 1 piece").max(100000, "Too many pieces"),
	unitPrice: z.coerce
		.number()
		.int("Prices are in cents")
		.min(0, "Price cannot be negative")
		.max(100_000_000, "Price is too high"),
});

const quoteSchema = z.object({
	currency: z.string({ error: "Choose a currency" }).trim().length(3, "Choose a currency"),
	validUntil: z.iso.date("Enter a valid date"),
	discountPercent: z.coerce.number().min(0, "Discount cannot be negative").max(100, "Discount cannot exceed 100%").default(0),
	shipping: z.coerce.number().int("Shipping is in cents").min(0, "Shipping cannot be negative").max(100_000_000).default(0),
	notes: z.preprocess((v) => (typeof v === "string" && !v.trim() ? undefined : v), z.string().trim().max(2000).optional()),
	lines: z.array(lineSchema, { error: "Add at least one line" }).min(1, "Add at least one line").max(MAX_LINES),
});

type QuoteInput = z.infer<typeof quoteSchema>;

async function parse(raw: unknown): Promise<QuoteInput> {
	const input = validate(quoteSchema, raw);
	const { currencies } = (await loadWholesaleRules()).rules;
	const errors: Record<string, string[]> = {};
	if (!currencies.includes(input.currency)) errors.currency = [`Currency must be one of ${currencies.join(", ")}`];
	if (input.validUntil < new Date().toISOString().slice(0, 10)) errors.validUntil = ["Valid-until cannot be in the past"];
	if (Math.round(input.discountPercent * 100) !== input.discountPercent * 100) {
		errors.discountPercent = ["Use at most two decimals"];
	}
	if (Object.keys(errors).length) throw new ValidationError({ message: Object.values(errors)[0][0], errors });
	return input;
}

function fieldsFor(input: QuoteInput) {
	const discountBps = Math.round(input.discountPercent * 100);
	const totals = quoteTotals(input.lines, discountBps, input.shipping);
	return {
		quote: {
			currency: input.currency,
			validUntil: input.validUntil,
			discountBps,
			subtotal: totals.subtotal,
			discount: totals.discount,
			shipping: totals.shipping,
			total: totals.total,
			notes: input.notes ?? null,
		},
		lines: input.lines.map((l, i) => ({ ...l, position: i + 1, lineTotal: totals.lineTotals[i] })),
	};
}

async function writeLines(quotationId: string, lines: ReturnType<typeof fieldsFor>["lines"], transaction: Transaction) {
	await QuotationLineModel.destroy({ where: { quotationId }, transaction });
	await QuotationLineModel.bulkCreate(
		lines.map((l) => ({ ...l, quotationId })),
		{ transaction },
	);
}

async function moveInquiry(inquiry: BulkOrderInquiryModel, from: InquiryStatus[], to: InquiryStatus, transaction: Transaction) {
	if (!from.includes(inquiry.status)) return;
	await ownerEvent(inquiry.id, { type: "status_changed", fromStatus: inquiry.status, toStatus: to }, transaction);
	await inquiry.update({ status: to }, { transaction });
}

async function newRevision(inquiry: BulkOrderInquiryModel, input: QuoteInput, transaction: Transaction): Promise<QuotationModel> {
	const latest = await QuotationModel.findOne({
		where: { inquiryId: inquiry.id },
		order: [["revision", "DESC"]],
		lock: transaction.LOCK.UPDATE,
		transaction,
	});
	if (latest?.status === "draft") {
		throw new ConflictError({ message: `Revision ${latest.revision} is still a draft; edit it instead` });
	}
	const { quote, lines } = fieldsFor(input);
	const revision = (latest?.revision ?? 0) + 1;
	const created = await QuotationModel.create({ ...quote, inquiryId: inquiry.id, revision, status: "draft" }, { transaction });
	await writeLines(created.id, lines, transaction);
	if (latest?.status === "sent") {
		await latest.update({ status: "superseded" }, { transaction });
		await ownerEvent(
			inquiry.id,
			{ type: "quotation", note: `Revision ${revision} started; revision ${latest.revision} superseded` },
			transaction,
		);
	} else {
		await ownerEvent(inquiry.id, { type: "quotation", note: `Revision ${revision} drafted` }, transaction);
	}
	await moveInquiry(inquiry, BEFORE_QUOTING, "quoting", transaction);
	return created;
}

const conflictOnRace = (err: unknown): never => {
	if (err instanceof UniqueConstraintError) throw new ConflictError({ message: "Another revision was just created; reload" });
	throw err;
};

async function create(reference: string, raw: unknown) {
	const input = await parse(raw);
	const id = await sequelize
		.transaction(async (transaction) => (await newRevision(await findInquiry(reference, transaction), input, transaction)).id)
		.catch(conflictOnRace);
	return show(id);
}

async function lockQuote(id: string, transaction: Transaction) {
	const quote = z.uuid().safeParse(id).success
		? await QuotationModel.findByPk(id, { lock: transaction.LOCK.UPDATE, transaction })
		: null;
	if (!quote) throw new NotFoundError({ message: "Quotation not found" });
	return quote;
}

/** A draft is edited in place; editing a sent quotation starts the next revision and supersedes this one. */
async function update(id: string, raw: unknown) {
	const input = await parse(raw);
	const resultId = await sequelize
		.transaction(async (transaction) => {
			const quote = await lockQuote(id, transaction);
			if (quote.status === "draft") {
				const { quote: fields, lines } = fieldsFor(input);
				await quote.update(fields, { transaction });
				await writeLines(quote.id, lines, transaction);
				return quote.id;
			}
			if (quote.status !== "sent") throw new ConflictError({ message: `A ${quote.status} quotation cannot be edited` });
			const inquiry = await BulkOrderInquiryModel.findByPk(quote.inquiryId, { transaction });
			return (await newRevision(inquiry as BulkOrderInquiryModel, input, transaction)).id;
		})
		.catch(conflictOnRace);
	return show(resultId);
}

/** Simulated: marks the revision sent and records it; nothing leaves the app. */
async function send(id: string) {
	await sequelize.transaction(async (transaction) => {
		const quote = await lockQuote(id, transaction);
		if (quote.status !== "draft")
			throw new ConflictError({ message: `Only a draft can be sent; this one is ${quote.status}` });
		await quote.update({ status: "sent", sentAt: new Date() }, { transaction });
		const inquiry = (await BulkOrderInquiryModel.findByPk(quote.inquiryId, { transaction })) as BulkOrderInquiryModel;
		await ownerEvent(
			inquiry.id,
			{ type: "quotation", note: `Revision ${quote.revision} sent (simulated: no email left the app)` },
			transaction,
		);
		await moveInquiry(inquiry, BEFORE_QUOTED, "quoted", transaction);
	});
	return show(id);
}

async function show(id: string) {
	const quote = z.uuid().safeParse(id).success
		? await QuotationModel.findByPk(id, {
				include: [
					{ model: QuotationLineModel, as: "lines" },
					{
						model: BulkOrderInquiryModel,
						as: "inquiry",
						attributes: ["reference", "company", "contactName", "email", "country", "city", "status"],
					},
				],
				order: [[{ model: QuotationLineModel, as: "lines" }, "position", "ASC"]],
			})
		: null;
	if (!quote) throw new NotFoundError({ message: "Quotation not found" });
	return quote.toJSON();
}

export const QuotationServ = { create, update, send, show };
