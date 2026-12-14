import { InquiryDraftModel } from "@models/index";
import { loadWholesaleRules } from "@modules/wholesale/rules";
import { validate } from "@utils/validation/validate";
import { Op } from "sequelize";
import { z } from "zod";

const MAX_DRAFT_BYTES = 64 * 1024;

const draftSchema = z
	.object({ payload: z.record(z.string(), z.unknown(), { error: "Draft must be an object" }) })
	.refine((v) => JSON.stringify(v.payload).length <= MAX_DRAFT_BYTES, { path: ["payload"], message: "Draft is too large" });

export interface DraftView {
	payload: Record<string, unknown>;
	savedAt: Date;
	expiresAt: Date;
}

const toView = (d: InquiryDraftModel): DraftView => ({ payload: d.payload, savedAt: d.updatedAt, expiresAt: d.expiresAt });

/** GET /wholesale/draft: this browser's unfinished request, or null once it has expired. */
async function find(guestToken: string | undefined): Promise<DraftView | null> {
	if (!guestToken) return null;
	const draft = await InquiryDraftModel.findOne({ where: { guestToken, expiresAt: { [Op.gt]: new Date() } } });
	return draft ? toView(draft) : null;
}

/** PUT /wholesale/draft: saves the whole draft for this browser, replacing the previous copy and renewing its expiry. */
async function save(guestToken: string, input: unknown): Promise<DraftView> {
	const { payload } = validate(draftSchema, input);
	const { rules } = await loadWholesaleRules();
	const expiresAt = new Date(Date.now() + rules.draftDays * 24 * 60 * 60 * 1000);
	const [draft] = await InquiryDraftModel.upsert(
		{ guestToken, payload, expiresAt },
		{ conflictFields: ["guest_token"] as never },
	);
	return toView(draft);
}

async function discard(guestToken: string | undefined): Promise<void> {
	if (guestToken) await InquiryDraftModel.destroy({ where: { guestToken } });
}

async function cleanupExpired(now = new Date()): Promise<number> {
	return InquiryDraftModel.destroy({ where: { expiresAt: { [Op.lte]: now } } });
}

export const DraftServ = { find, save, discard, cleanupExpired };
