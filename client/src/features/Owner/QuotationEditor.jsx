import { FileText, Plus, Printer, Send, Trash2 } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import Button from "@/components/Button/Button";
import Input from "@/components/Input/Input";
import Select from "@/components/Select/Select";
import { useSaveQuotationMutation, useSendQuotationMutation } from "@/features/Owner/ownerApi";
import { useGetWholesaleRulesQuery } from "@/features/Wholesale/wholesaleApi";
import useToast from "@/Hooks/useToast";
import { formatDate, formatMoney } from "@/utils/formatters";
import { QUOTATION_STATUS_LABELS } from "@/utils/ownerLabels";
import { fromCents, quoteTotals, toCents } from "@/utils/quoteMath";

const DAY_MS = 24 * 60 * 60 * 1000;
const inDays = (n) => new Date(Date.now() + n * DAY_MS).toISOString().slice(0, 10);
const EDITABLE = ["draft", "sent"];

const describeLine = (l) =>
	[l.productName ?? l.categorySlug.replace(/-/g, " "), l.fabricName, l.style].filter(Boolean).join(", ").slice(0, 300);

const formFromQuote = (q) => ({
	currency: q.currency,
	validUntil: q.validUntil < inDays(0) ? inDays(30) : q.validUntil,
	discountPercent: String(q.discountBps / 100),
	shipping: fromCents(q.shipping),
	notes: q.notes ?? "",
	lines: q.lines.map((l) => ({ description: l.description, quantity: String(l.quantity), unitPrice: fromCents(l.unitPrice) })),
});

const formFromInquiry = (inquiry) => ({
	currency: inquiry.currency ?? "USD",
	validUntil: inDays(30),
	discountPercent: "0",
	shipping: "0.00",
	notes: "",
	lines: inquiry.lines.length
		? inquiry.lines.map((l) => ({ description: describeLine(l), quantity: String(l.quantity), unitPrice: "" }))
		: [{ description: "", quantity: "1", unitPrice: "" }],
});

/** Local checks so a typo is caught before the round trip; the server validates everything again. */
function check(form) {
	const errors = {};
	form.lines.forEach((l, i) => {
		if (!l.description.trim()) errors[`lines.${i}.description`] = "Describe the line";
		if (!/^\d+$/.test(l.quantity) || Number(l.quantity) < 1) errors[`lines.${i}.quantity`] = "Whole pieces, 1 or more";
		if (Number.isNaN(toCents(l.unitPrice))) errors[`lines.${i}.unitPrice`] = "A price like 189.50";
	});
	if (Number.isNaN(toCents(form.shipping))) errors.shipping = "An amount like 125.00";
	if (!/^\d+(\.\d{1,2})?$/.test(form.discountPercent) || Number(form.discountPercent) > 100) {
		errors.discountPercent = "0 to 100, up to two decimals";
	}
	return errors;
}

/** The quotation panel on an inquiry: its revisions, and the editor for a new or existing one. */
export default function QuotationEditor({ inquiry }) {
	const quotations = inquiry.quotations ?? [];
	const { data: rules } = useGetWholesaleRulesQuery();
	const currencies = rules?.rules.currencies ?? ["USD", "EUR", "GBP"];
	const [editing, setEditing] = useState(
		/** @type {null | { id: string | null, status?: string, revision?: number }} */ (null),
	);
	const [form, setForm] = useState(() => formFromInquiry(inquiry));
	const [errors, setErrors] = useState({});
	const [save, { isLoading: saving }] = useSaveQuotationMutation();
	const [send, { isLoading: sending }] = useSendQuotationMutation();
	const toast = useToast();
	const openDraft = quotations.find((q) => q.status === "draft");

	const start = (quote) => {
		setErrors({});
		setForm(quote ? formFromQuote(quote) : formFromInquiry(inquiry));
		setEditing(quote ? { id: quote.id, status: quote.status, revision: quote.revision } : { id: null });
	};
	const set = (patch) => setForm((f) => ({ ...f, ...patch }));
	const setLine = (i, patch) => setForm((f) => ({ ...f, lines: f.lines.map((l, j) => (j === i ? { ...l, ...patch } : l)) }));

	const preview = quoteTotals(
		form.lines.map((l) => ({ quantity: Number(l.quantity) || 0, unitPrice: toCents(l.unitPrice) || 0 })),
		Math.round((Number(form.discountPercent) || 0) * 100),
		toCents(form.shipping) || 0,
	);

	const submit = async (e) => {
		e.preventDefault();
		const local = check(form);
		setErrors(local);
		if (Object.keys(local).length) return;
		const body = {
			currency: form.currency,
			validUntil: form.validUntil,
			discountPercent: Number(form.discountPercent),
			shipping: toCents(form.shipping),
			notes: form.notes,
			lines: form.lines.map((l) => ({
				description: l.description,
				quantity: Number(l.quantity),
				unitPrice: toCents(l.unitPrice),
			})),
		};
		try {
			const saved = await save({ reference: inquiry.reference, id: editing?.id ?? null, body }).unwrap();
			setEditing({ id: saved.id, status: saved.status, revision: saved.revision });
			setForm(formFromQuote(saved));
			toast({ title: `Revision ${saved.revision} saved as a draft`, tone: "success" });
		} catch (err) {
			const fieldErrors = Object.fromEntries(Object.entries(err?.data?.errors ?? {}).map(([k, v]) => [k, v[0]]));
			setErrors(fieldErrors);
			toast({ title: err?.data?.message ?? "The quotation was not saved", tone: "danger" });
		}
	};

	const markSent = async (id) => {
		try {
			const sent = await send({ reference: inquiry.reference, id }).unwrap();
			setEditing(null);
			toast({
				title: `Revision ${sent.revision} marked as sent`,
				description: "Simulated: nothing was emailed.",
				tone: "success",
			});
		} catch (err) {
			toast({ title: err?.data?.message ?? "Could not mark it as sent", tone: "danger" });
		}
	};

	return (
		<section className="border border-line bg-surface p-5" aria-labelledby="quotes-title" data-testid="owner-quotations">
			<div className="flex flex-wrap items-center justify-between gap-3">
				<h2 id="quotes-title" className="font-display text-2xl">
					Quotations
				</h2>
				{!editing && !openDraft && (
					<Button size="sm" onClick={() => start(null)} data-testid="owner-quote-new">
						<Plus className="size-4" aria-hidden /> {quotations.length ? "New revision" : "Start a quotation"}
					</Button>
				)}
			</div>

			{quotations.length > 0 && (
				<ul className="mt-4 divide-y divide-line border-y border-line" data-testid="owner-quote-revisions">
					{quotations.map((q) => (
						<li
							key={q.id}
							className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3 text-sm"
							data-testid={`owner-quote-rev-${q.revision}`}
						>
							<span className="font-medium">Revision {q.revision}</span>
							<span className={q.status === "superseded" ? "text-ink-muted line-through" : "text-brass"}>
								{QUOTATION_STATUS_LABELS[q.status]}
							</span>
							<span className="tabular-nums">{formatMoney(q.total, q.currency)}</span>
							<span className="text-ink-muted">
								{q.sentAt ? `Sent ${formatDate(q.sentAt)}` : `Valid until ${formatDate(q.validUntil)}`}
							</span>
							<span className="ml-auto flex flex-wrap gap-2">
								<Link
									to={`/owner/quotations/${q.id}/print`}
									className="inline-flex items-center gap-1 text-ink-muted hover:text-ink"
									data-testid={`owner-quote-print-${q.revision}`}
								>
									<Printer className="size-4" aria-hidden /> Preview
								</Link>
								{EDITABLE.includes(q.status) && !editing && (
									<button
										type="button"
										className="inline-flex items-center gap-1 text-ink-muted hover:text-ink"
										onClick={() => start(q)}
										data-testid={`owner-quote-edit-${q.revision}`}
									>
										<FileText className="size-4" aria-hidden /> Edit
									</button>
								)}
								{q.status === "draft" && !editing && (
									<button
										type="button"
										className="inline-flex items-center gap-1 text-brass hover:text-ink"
										onClick={() => markSent(q.id)}
										disabled={sending}
										data-testid={`owner-quote-send-${q.revision}`}
									>
										<Send className="size-4" aria-hidden /> Mark as sent
									</button>
								)}
							</span>
						</li>
					))}
				</ul>
			)}
			{!quotations.length && !editing && <p className="mt-3 text-sm text-ink-muted">No quotation yet.</p>}

			{editing && (
				<form onSubmit={submit} noValidate className="mt-5 space-y-5" data-testid="owner-quote-form">
					{editing.status === "sent" && (
						<p className="border-l-2 border-brass bg-bg px-3 py-2 text-sm" role="note">
							Revision {editing.revision} was already sent. Saving creates revision {editing.revision + 1} and marks
							revision {editing.revision} superseded; both stay on record.
						</p>
					)}
					<div className="space-y-3">
						{form.lines.map((line, i) => (
							<fieldset
								key={i}
								className="grid gap-3 border border-line p-3 sm:grid-cols-[1fr_6rem_8rem_auto] sm:items-end"
							>
								<legend className="sr-only">Line {i + 1}</legend>
								<Input
									label="Description"
									value={line.description}
									onChange={(e) => setLine(i, { description: e.target.value })}
									error={errors[`lines.${i}.description`]}
									data-testid={`owner-quote-line-${i}-description`}
								/>
								<Input
									label="Pieces"
									inputMode="numeric"
									value={line.quantity}
									onChange={(e) => setLine(i, { quantity: e.target.value })}
									error={errors[`lines.${i}.quantity`]}
									data-testid={`owner-quote-line-${i}-quantity`}
								/>
								<Input
									label={`Unit price (${form.currency})`}
									inputMode="decimal"
									value={line.unitPrice}
									onChange={(e) => setLine(i, { unitPrice: e.target.value })}
									error={errors[`lines.${i}.unitPrice`]}
									data-testid={`owner-quote-line-${i}-price`}
								/>
								<div className="flex items-center justify-between gap-3 sm:block sm:text-right">
									<span className="text-sm tabular-nums" data-testid={`owner-quote-line-${i}-total`}>
										{formatMoney(preview.lineTotals[i], form.currency)}
									</span>
									<button
										type="button"
										onClick={() => set({ lines: form.lines.filter((_, j) => j !== i) })}
										disabled={form.lines.length === 1}
										className="text-ink-muted hover:text-danger disabled:opacity-30 sm:mt-2"
										aria-label={`Remove line ${i + 1}`}
									>
										<Trash2 className="size-4" aria-hidden />
									</button>
								</div>
							</fieldset>
						))}
						<Button
							variant="ghost"
							size="sm"
							onClick={() => set({ lines: [...form.lines, { description: "", quantity: "1", unitPrice: "" }] })}
							data-testid="owner-quote-add-line"
						>
							<Plus className="size-4" aria-hidden /> Add a line
						</Button>
					</div>

					<div className="grid gap-3 sm:grid-cols-4">
						<Select
							label="Currency"
							value={form.currency}
							onChange={(e) => set({ currency: e.target.value })}
							options={currencies.map((c) => ({ value: c, label: c }))}
							error={errors.currency}
						/>
						<Input
							label="Valid until"
							type="date"
							value={form.validUntil}
							min={inDays(0)}
							onChange={(e) => set({ validUntil: e.target.value })}
							error={errors.validUntil}
							data-testid="owner-quote-valid"
						/>
						<Input
							label="Discount %"
							inputMode="decimal"
							value={form.discountPercent}
							onChange={(e) => set({ discountPercent: e.target.value })}
							error={errors.discountPercent}
							data-testid="owner-quote-discount"
						/>
						<Input
							label={`Shipping (${form.currency})`}
							inputMode="decimal"
							value={form.shipping}
							onChange={(e) => set({ shipping: e.target.value })}
							error={errors.shipping}
							data-testid="owner-quote-shipping"
						/>
					</div>
					<Input
						label="Notes for the buyer"
						value={form.notes}
						onChange={(e) => set({ notes: e.target.value })}
						hint="Shown on the quotation"
					/>

					<dl className="ml-auto max-w-xs space-y-1 text-sm" aria-live="polite" data-testid="owner-quote-totals">
						<div className="flex justify-between">
							<dt className="text-ink-muted">Subtotal</dt>
							<dd className="tabular-nums">{formatMoney(preview.subtotal, form.currency)}</dd>
						</div>
						<div className="flex justify-between">
							<dt className="text-ink-muted">Discount</dt>
							<dd className="tabular-nums">−{formatMoney(preview.discount, form.currency)}</dd>
						</div>
						<div className="flex justify-between">
							<dt className="text-ink-muted">Shipping estimate</dt>
							<dd className="tabular-nums">{formatMoney(preview.shipping, form.currency)}</dd>
						</div>
						<div className="flex justify-between border-t border-line pt-1 font-medium">
							<dt>Total</dt>
							<dd className="tabular-nums" data-testid="owner-quote-total">
								{formatMoney(preview.total, form.currency)}
							</dd>
						</div>
					</dl>

					<div className="flex flex-wrap justify-end gap-2">
						<Button variant="ghost" onClick={() => setEditing(null)}>
							Close
						</Button>
						<Button type="submit" loading={saving} data-testid="owner-quote-save">
							Save draft
						</Button>
						{editing.status === "draft" && editing.id && (
							<Button
								variant="accent"
								loading={sending}
								onClick={() => markSent(editing.id)}
								data-testid="owner-quote-send"
							>
								<Send className="size-4" aria-hidden /> Mark as sent
							</Button>
						)}
					</div>
					<p className="text-right text-xs text-ink-muted">
						Sending is simulated: the quotation is marked as sent and recorded; nothing is emailed.
					</p>
				</form>
			)}
		</section>
	);
}
