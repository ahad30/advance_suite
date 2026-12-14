import { useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { getLocalUpdatedAt } from "@/features/Wholesale/quotePersistence";
import { hasContent, replaceDraft } from "@/features/Wholesale/quoteSlice";
import { useGetQuoteDraftQuery, useSaveQuoteDraftMutation } from "@/features/Wholesale/wholesaleApi";

const SAVE_DELAY_MS = 1200;

/**
 * Keeps the quote request in step with this browser's server draft: takes the server copy once if it is newer,
 * then saves changes after a short pause. Returns the save status for the progress line.
 * @param {import("./quoteSlice").QuoteDraft} draft
 * @returns {"idle" | "saving" | "saved" | "offline"}
 */
export default function useDraftSync(draft) {
	const dispatch = useDispatch();
	const { data: serverDraft, isSuccess } = useGetQuoteDraftQuery();
	const [save] = useSaveQuoteDraftMutation();
	const [status, setStatus] = useState(/** @type {"idle" | "saving" | "saved" | "offline"} */ ("idle"));
	const adopted = useRef(false);

	useEffect(() => {
		if (!isSuccess || adopted.current) return;
		adopted.current = true;
		const payload = serverDraft?.payload;
		const savedAt = serverDraft ? Date.parse(serverDraft.savedAt) : 0;
		if (payload?.idempotencyKey && Array.isArray(payload.lines) && savedAt > getLocalUpdatedAt())
			dispatch(replaceDraft(payload));
	}, [isSuccess, serverDraft, dispatch]);

	useEffect(() => {
		if (!adopted.current || !hasContent(draft)) return undefined;
		const timer = setTimeout(() => {
			setStatus("saving");
			save(draft)
				.unwrap()
				.then(() => setStatus("saved"))
				.catch(() => setStatus("offline"));
		}, SAVE_DELAY_MS);
		return () => clearTimeout(timer);
	}, [draft, save]);

	return status;
}
