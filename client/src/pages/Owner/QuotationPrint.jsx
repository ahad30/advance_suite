import { ArrowLeft, Printer } from "lucide-react";
import { Helmet } from "react-helmet-async";
import { Link, useParams } from "react-router-dom";
import Button from "@/components/Button/Button";
import Skeleton from "@/components/Skeleton/Skeleton";
import { useGetQuotationQuery } from "@/features/Owner/ownerApi";
import { formatDate, formatMoney } from "@/utils/formatters";
import { QUOTATION_STATUS_LABELS } from "@/utils/ownerLabels";

/** /owner/quotations/:id/print: the quotation as the buyer would see it, ready for the browser's print dialog. */
export default function QuotationPrint() {
	const { id = "" } = useParams();
	const { data: q, isLoading, isError } = useGetQuotationQuery(id);

	if (isLoading) return <Skeleton className="h-96 w-full" />;
	if (isError || !q) return <p className="py-16 text-center text-ink-muted">This quotation could not load.</p>;
	const money = (cents) => formatMoney(cents, q.currency);

	return (
		<>
			<Helmet>
				<title>{`Quotation ${q.inquiry.reference} rev ${q.revision} | Advance Suite demo`}</title>
			</Helmet>
			<div className="mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
				<Link
					to={`/owner/inquiries/${q.inquiry.reference}`}
					className="inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink"
				>
					<ArrowLeft className="size-4" aria-hidden /> {q.inquiry.reference}
				</Link>
				<Button onClick={() => window.print()} data-testid="quote-print">
					<Printer className="size-4" aria-hidden /> Print or save as PDF
				</Button>
			</div>

			<article
				className="mx-auto max-w-3xl bg-[#FBF8F2] p-8 text-[#1E1C1A] shadow-2xl print:max-w-none print:p-0 print:shadow-none sm:p-12"
				data-testid="quote-document"
			>
				<p className="border border-[#A2312B] px-3 py-1.5 text-center text-xs uppercase tracking-[0.14em] text-[#A2312B]">
					Demonstration quotation · fictional figures · not an offer
				</p>
				<header className="mt-8 flex flex-wrap items-start justify-between gap-6">
					<div>
						<p className="font-display text-3xl">Advance Suite</p>
						<p className="mt-1 text-sm text-[#1E1C1A]/70">Wholesale tailoring · demo prototype</p>
					</div>
					<dl className="text-right text-sm">
						<dt className="sr-only">Quotation</dt>
						<dd className="font-display text-2xl">
							Quotation {q.inquiry.reference}-R{q.revision}
						</dd>
						<dd className="mt-1 text-[#1E1C1A]/70">
							{QUOTATION_STATUS_LABELS[q.status]} · issued {formatDate(q.sentAt ?? q.createdAt)}
						</dd>
						<dd className="text-[#1E1C1A]/70">Valid until {formatDate(q.validUntil)}</dd>
					</dl>
				</header>

				<section className="mt-8 border-t border-[#1E1C1A]/20 pt-4 text-sm">
					<p className="text-xs uppercase tracking-[0.14em] text-[#1E1C1A]/60">Prepared for</p>
					<p className="mt-1 font-medium">{q.inquiry.company}</p>
					<p>{q.inquiry.contactName}</p>
					<p className="text-[#1E1C1A]/70">{[q.inquiry.city, q.inquiry.country].filter(Boolean).join(", ")}</p>
				</section>

				<table className="mt-8 w-full text-sm">
					<thead>
						<tr className="border-b border-[#1E1C1A]/30 text-left text-xs uppercase tracking-[0.1em] text-[#1E1C1A]/60">
							<th className="py-2 font-normal">Item</th>
							<th className="py-2 text-right font-normal">Pieces</th>
							<th className="py-2 text-right font-normal">Unit</th>
							<th className="py-2 text-right font-normal">Amount</th>
						</tr>
					</thead>
					<tbody>
						{q.lines.map((l) => (
							<tr key={l.id} className="border-b border-[#1E1C1A]/10 align-top">
								<td className="py-2 pr-4">{l.description}</td>
								<td className="py-2 text-right tabular-nums">{l.quantity}</td>
								<td className="py-2 text-right tabular-nums">{money(l.unitPrice)}</td>
								<td className="py-2 text-right tabular-nums">{money(l.lineTotal)}</td>
							</tr>
						))}
					</tbody>
				</table>

				<dl className="ml-auto mt-6 max-w-xs space-y-1 text-sm">
					<div className="flex justify-between">
						<dt>Subtotal</dt>
						<dd className="tabular-nums">{money(q.subtotal)}</dd>
					</div>
					{q.discount > 0 && (
						<div className="flex justify-between">
							<dt>Discount ({q.discountBps / 100}%)</dt>
							<dd className="tabular-nums">−{money(q.discount)}</dd>
						</div>
					)}
					<div className="flex justify-between">
						<dt>Shipping estimate</dt>
						<dd className="tabular-nums">{money(q.shipping)}</dd>
					</div>
					<div className="flex justify-between border-t border-[#1E1C1A]/40 pt-2 font-display text-xl">
						<dt>Total</dt>
						<dd className="tabular-nums" data-testid="quote-document-total">
							{money(q.total)}
						</dd>
					</div>
				</dl>

				{q.notes && <p className="mt-8 border-l-2 border-[#1E1C1A]/30 pl-4 text-sm">{q.notes}</p>}
				<p className="mt-10 text-xs text-[#1E1C1A]/60">
					Prepared in the Advance Suite demonstration by SaihanLabs. Prices, terms and delivery are fictional demo
					values until the owner confirms them.
				</p>
			</article>
		</>
	);
}
