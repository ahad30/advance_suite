import sequelize from "@libs/db/connection";
import {
	BulkOrderInquiryModel,
	CategoryModel,
	FabricModel,
	InquiryAttachmentModel,
	InquiryEventModel,
	InquiryLineModel,
	InquirySampleModel,
	ProductModel,
} from "@models/index";
import { DraftServ } from "@modules/wholesale/services/draft.serv";
import { loadWholesaleRules, type WholesaleRules } from "@modules/wholesale/rules";
import { ConflictError, ValidationError, type FieldErrors } from "@utils/shared/app-errors";
import { BUSINESS_TYPE_KEYS, INQUIRY_REQUEST_TYPES, SIZES, type BusinessType } from "@utils/shared/constants";
import { validate } from "@utils/validation/validate";
import { QueryTypes, type Transaction } from "sequelize";
import { z } from "zod";

export interface InquiryReceipt {
	reference: string;
	requestType: "quote" | "samples";
	totalPieces: number;
	lineCount: number;
	sampleCount: number;
	attachmentCount: number;
	submittedAt: Date;
	duplicate: boolean;
}

const blank = (v: unknown) => (typeof v === "string" && v.trim() === "" ? undefined : v);
const optionalText = (max: number, label: string) =>
	z.preprocess(blank, z.string().trim().max(max, `${label} is too long`).optional());
const slug = z.string().trim().min(1).max(140);
const MAX_CUSTOMISATION_BYTES = 8 * 1024;

const lineSchema = z.object({
	categorySlug: slug,
	productSlug: z.preprocess(blank, slug.optional()),
	fabricSlug: z.preprocess(blank, slug.optional()),
	colour: optionalText(60, "Colour"),
	style: optionalText(160, "Style"),
	sizes: z.record(z.string(), z.coerce.number().int("Quantities are whole numbers").min(0).max(5000)),
	customisation: z
		.record(z.string(), z.unknown())
		.refine((v) => JSON.stringify(v).length <= MAX_CUSTOMISATION_BYTES, "Customisation is too large")
		.optional(),
	notes: optionalText(1000, "Line notes"),
});

export const inquirySchema = z.object({
	idempotencyKey: z.uuid("Missing request key"),
	requestType: z.enum(INQUIRY_REQUEST_TYPES, { error: "Choose a quote or a sample request" }),
	company: z.string({ error: "Company is required" }).trim().min(2, "Company is required").max(160, "Company is too long"),
	contactName: z.string({ error: "Contact name is required" }).trim().min(2, "Contact name is required").max(120),
	email: z.email("Enter a valid email address").max(160),
	phone: optionalText(30, "Phone"),
	businessType: z.enum(BUSINESS_TYPE_KEYS as unknown as [BusinessType, ...BusinessType[]], { error: "Choose a business type" }),
	country: optionalText(80, "Country"),
	city: optionalText(120, "City"),
	website: optionalText(200, "Website"),
	currency: z.string().default("USD"),
	deadline: z.preprocess(blank, z.iso.date("Enter a valid date").optional()),
	privateLabel: z.boolean().default(false),
	customPackaging: z.boolean().default(false),
	samplesFirst: z.boolean().default(false),
	notes: optionalText(4000, "Notes"),
	lines: z.array(lineSchema).default([]),
	samples: z.array(slug).default([]),
	attachmentIds: z.array(z.uuid()).max(20).default([]),
	utmSource: optionalText(120, "utm_source"),
	utmMedium: optionalText(120, "utm_medium"),
	utmCampaign: optionalText(120, "utm_campaign"),
	landingPath: optionalText(255, "Landing path"),
	isDemo: z.boolean().default(false),
});

export type InquiryInput = z.infer<typeof inquirySchema>;

const KNOWN_SIZES = new Set<string>(SIZES);

/** The business-rule checks zod cannot express; every message is keyed by the field it belongs to. */
export function checkRules(input: InquiryInput, rules: WholesaleRules): FieldErrors {
	const errors: FieldErrors = {};
	const add = (key: string, message: string) => (errors[key] ??= []).push(message);

	if (!rules.currencies.includes(input.currency)) add("currency", `Currency must be one of ${rules.currencies.join(", ")}`);
	if (input.deadline && input.deadline < new Date().toISOString().slice(0, 10)) add("deadline", "Choose a date in the future");

	if (input.requestType === "samples") {
		if (input.lines.length) add("lines", "A sample request has no garment lines");
		if (!input.samples.length) add("samples", "Choose at least one cloth to sample");
	} else if (!input.lines.length) add("lines", "Add at least one garment");
	if (input.lines.length > rules.maxLines) add("lines", `Up to ${rules.maxLines} garment lines per request`);
	if (input.samples.length > rules.maxSampleFabrics) add("samples", `Up to ${rules.maxSampleFabrics} cloths can be sampled`);
	if (new Set(input.samples).size !== input.samples.length) add("samples", "Each cloth can be sampled once");

	input.lines.forEach((line, i) => {
		let total = 0;
		for (const [size, qty] of Object.entries(line.sizes)) {
			if (!KNOWN_SIZES.has(size)) add(`lines.${i}.sizes`, `Unknown size ${size}`);
			else if (qty > 0 && qty < rules.minPiecesPerSize) {
				add(`lines.${i}.sizes.${size}`, `At least ${rules.minPiecesPerSize} pieces per size`);
			}
			total += qty;
		}
		if (total < rules.minPiecesPerLine) add(`lines.${i}.sizes`, `At least ${rules.minPiecesPerLine} pieces per garment line`);
	});
	return errors;
}

const lineTotal = (sizes: Record<string, number>) => Object.values(sizes).reduce((a, b) => a + b, 0);
const nonZero = (sizes: Record<string, number>) => Object.fromEntries(Object.entries(sizes).filter(([, q]) => q > 0));

async function nextReference(transaction: Transaction, now = new Date()): Promise<string> {
	const [row] = await sequelize.query<{ n: string }>("SELECT nextval('inquiry_reference_seq') AS n", {
		type: QueryTypes.SELECT,
		transaction,
	});
	const yymm = `${String(now.getUTCFullYear()).slice(2)}${String(now.getUTCMonth() + 1).padStart(2, "0")}`;
	return `AS-Q-${yymm}-${String(row.n).padStart(4, "0")}`;
}

async function receiptFor(
	inquiry: BulkOrderInquiryModel,
	duplicate: boolean,
	transaction?: Transaction,
): Promise<InquiryReceipt> {
	const [lineCount, sampleCount, attachmentCount] = await Promise.all([
		InquiryLineModel.count({ where: { inquiryId: inquiry.id }, transaction }),
		InquirySampleModel.count({ where: { inquiryId: inquiry.id }, transaction }),
		InquiryAttachmentModel.count({ where: { inquiryId: inquiry.id }, transaction }),
	]);
	return {
		reference: inquiry.reference,
		requestType: inquiry.requestType,
		totalPieces: inquiry.quantity,
		lineCount,
		sampleCount,
		attachmentCount,
		submittedAt: inquiry.createdAt,
		duplicate,
	};
}

/** A repeat of an already-stored request returns its receipt; the same key from another browser is refused. */
async function existingFor(idempotencyKey: string, guestToken: string): Promise<InquiryReceipt | null> {
	const found = await BulkOrderInquiryModel.findOne({ where: { idempotencyKey } });
	if (!found) return null;
	if (found.guestToken !== guestToken) throw new ConflictError({ message: "This request key has already been used" });
	return receiptFor(found, true);
}

/**
 * POST /wholesale/inquiries: validates against the configured rules, then stores the inquiry, its lines, samples,
 * attachments and a "created" event in one transaction. Safe to retry with the same idempotency key.
 */
async function submit(guestToken: string, raw: unknown): Promise<InquiryReceipt> {
	const input = validate(inquirySchema, raw);
	const repeat = await existingFor(input.idempotencyKey, guestToken);
	if (repeat) return repeat;

	const { rules } = await loadWholesaleRules();
	const errors = checkRules(input, rules);

	const categories = new Map(
		(
			await CategoryModel.findAll({ where: { slug: [...new Set(input.lines.map((l) => l.categorySlug))], isActive: true } })
		).map((c) => [c.slug, c]),
	);
	const productSlugs = input.lines.map((l) => l.productSlug).filter((s): s is string => !!s);
	const products = new Map(
		(await ProductModel.findAll({ where: { slug: productSlugs, status: "active" } })).map((p) => [p.slug, p]),
	);
	const fabricSlugs = [...input.lines.map((l) => l.fabricSlug).filter((s): s is string => !!s), ...input.samples];
	const fabrics = new Map((await FabricModel.findAll({ where: { slug: fabricSlugs } })).map((f) => [f.slug, f]));

	input.lines.forEach((line, i) => {
		if (!categories.has(line.categorySlug)) (errors[`lines.${i}.categorySlug`] ??= []).push("Choose a garment type");
		if (line.productSlug && !products.has(line.productSlug))
			(errors[`lines.${i}.productSlug`] ??= []).push("Unknown product");
		if (line.fabricSlug && !fabrics.has(line.fabricSlug)) (errors[`lines.${i}.fabricSlug`] ??= []).push("Unknown cloth");
	});
	input.samples.forEach((s, i) => {
		if (!fabrics.has(s)) (errors[`samples.${i}`] ??= []).push("Unknown cloth");
	});

	const attachments = input.attachmentIds.length
		? await InquiryAttachmentModel.findAll({ where: { id: input.attachmentIds, guestToken, inquiryId: null } })
		: [];
	if (attachments.length !== new Set(input.attachmentIds).size) {
		(errors.attachmentIds ??= []).push("One of the attached files is no longer available; please attach it again");
	}

	if (Object.keys(errors).length) {
		throw new ValidationError({ message: "Please check the highlighted fields", errors });
	}

	const quantity = input.lines.reduce((sum, l) => sum + lineTotal(l.sizes), 0);

	try {
		const receipt = await sequelize.transaction(async (transaction) => {
			const inquiry = await BulkOrderInquiryModel.create(
				{
					reference: await nextReference(transaction),
					requestType: input.requestType,
					company: input.company,
					contactName: input.contactName,
					email: input.email,
					phone: input.phone ?? null,
					businessType: input.businessType,
					country: input.country ?? null,
					city: input.city ?? null,
					website: input.website ?? null,
					currency: input.currency,
					quantity,
					products: null,
					deadline: input.deadline ?? null,
					privateLabel: input.privateLabel,
					customPackaging: input.customPackaging,
					samplesFirst: input.samplesFirst || input.requestType === "samples",
					notes: input.notes ?? null,
					utmSource: input.utmSource ?? null,
					utmMedium: input.utmMedium ?? null,
					utmCampaign: input.utmCampaign ?? null,
					landingPath: input.landingPath ?? null,
					nextFollowUpAt: null,
					guestToken,
					idempotencyKey: input.idempotencyKey,
					isDemo: input.isDemo,
				},
				{ transaction },
			);
			await InquiryLineModel.bulkCreate(
				input.lines.map((line, i) => {
					const product = line.productSlug ? products.get(line.productSlug) : undefined;
					const fabric = line.fabricSlug ? fabrics.get(line.fabricSlug) : undefined;
					const sizes = nonZero(line.sizes);
					return {
						inquiryId: inquiry.id,
						position: i + 1,
						categorySlug: line.categorySlug,
						productId: product?.id ?? null,
						productName: product?.title ?? null,
						fabricId: fabric?.id ?? null,
						fabricName: fabric?.name ?? null,
						colour: line.colour ?? fabric?.color ?? null,
						style: line.style ?? null,
						sizeBreakdown: sizes,
						quantity: lineTotal(sizes),
						customisation: line.customisation ?? null,
						notes: line.notes ?? null,
					};
				}),
				{ transaction },
			);
			await InquirySampleModel.bulkCreate(
				input.samples.map((s) => {
					const fabric = fabrics.get(s)!;
					return { inquiryId: inquiry.id, fabricId: fabric.id, fabricName: fabric.name };
				}),
				{ transaction },
			);
			if (attachments.length) {
				const [claimed] = await InquiryAttachmentModel.update(
					{ inquiryId: inquiry.id },
					{ where: { id: attachments.map((a) => a.id), guestToken, inquiryId: null }, transaction },
				);
				if (claimed !== attachments.length) {
					throw new ValidationError({
						message: "One of the attached files is no longer available; please attach it again",
						errors: { attachmentIds: ["One of the attached files is no longer available; please attach it again"] },
					});
				}
			}
			await InquiryEventModel.create(
				{ inquiryId: inquiry.id, type: "created", fromStatus: null, toStatus: "new", actorRole: "guest", note: null },
				{ transaction },
			);
			return receiptFor(inquiry, false, transaction);
		});
		await DraftServ.discard(guestToken);
		return receipt;
	} catch (err) {
		//? two simultaneous submits with one key: the unique index lets one through and the other returns its receipt
		const fields = (err as { fields?: Record<string, unknown> }).fields;
		if ((err as Error).name === "SequelizeUniqueConstraintError" && fields && "idempotency_key" in fields) {
			const winner = await existingFor(input.idempotencyKey, guestToken);
			if (winner) return winner;
		}
		throw err;
	}
}

export const InquiryServ = { submit };
