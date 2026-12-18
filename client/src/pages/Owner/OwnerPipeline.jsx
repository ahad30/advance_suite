import { Search } from "lucide-react";
import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { Link, useSearchParams } from "react-router-dom";
import Skeleton from "@/components/Skeleton/Skeleton";
import { useGetOwnerInquiriesQuery, useMoveInquiryMutation } from "@/features/Owner/ownerApi";
import useToast from "@/Hooks/useToast";
import { formatDate, formatMoney } from "@/utils/formatters";
import { INQUIRY_STATUS_OPTIONS, QUOTATION_STATUS_LABELS, inquiryStatusLabel } from "@/utils/ownerLabels";

function InquiryCard({ inquiry }) {
	const [move, { isLoading }] = useMoveInquiryMutation();
	const toast = useToast();
	const onMove = async (status) => {
		try {
			await move({ reference: inquiry.reference, status }).unwrap();
			toast({ title: `${inquiry.reference} moved to ${inquiryStatusLabel(status)}`, tone: "success" });
		} catch (err) {
			toast({ title: err?.data?.message ?? "The move did not go through", tone: "danger" });
		}
	};

	return (
		<li className="border border-line bg-bg p-3" data-testid={`owner-card-${inquiry.reference}`}>
			<Link to={`/owner/inquiries/${inquiry.reference}`} className="block hover:text-brass">
				<span className="text-[11px] tracking-[0.08em] text-ink-muted">{inquiry.reference}</span>
				<span className="mt-1 block font-medium leading-snug">{inquiry.company}</span>
			</Link>
			<p className="mt-1 text-xs text-ink-muted">
				{inquiry.requestType === "samples" ? "Samples only" : `${inquiry.totalPieces} pieces`} ·{" "}
				{formatDate(inquiry.createdAt)}
			</p>
			<div className="mt-2 flex flex-wrap gap-1.5 text-[11px]">
				{inquiry.followUpDue && <span className="bg-warning/15 px-1.5 py-0.5 text-warning">Follow-up due</span>}
				{inquiry.latestQuote && (
					<span className="border border-line px-1.5 py-0.5">
						Rev {inquiry.latestQuote.revision} · {QUOTATION_STATUS_LABELS[inquiry.latestQuote.status]} ·{" "}
						{formatMoney(inquiry.latestQuote.total, inquiry.latestQuote.currency)}
					</span>
				)}
				{inquiry.isDemo && <span className="border border-line px-1.5 py-0.5 text-ink-muted">Guided demo</span>}
			</div>
			<label className="mt-3 flex items-center gap-2 text-xs text-ink-muted">
				Move to
				<select
					value={inquiry.status}
					disabled={isLoading}
					onChange={(e) => onMove(e.target.value)}
					className="min-w-0 flex-1 border border-line bg-surface px-1.5 py-1 text-ink"
					data-testid={`owner-move-${inquiry.reference}`}
				>
					{INQUIRY_STATUS_OPTIONS.map((s) => (
						<option key={s.key} value={s.key}>
							{s.label}
						</option>
					))}
				</select>
			</label>
		</li>
	);
}

/** /owner/pipeline: every request in a column for its status, newest first. */
export default function OwnerPipeline() {
	const [params, setParams] = useSearchParams();
	const status = params.get("status") ?? "";
	const [query, setQuery] = useState(params.get("q") ?? "");
	const q = params.get("q") ?? "";
	const { data, isLoading, isError, isFetching } = useGetOwnerInquiriesQuery(q ? { q } : {}, {
		refetchOnMountOrArgChange: true,
	});
	const columns = status ? INQUIRY_STATUS_OPTIONS.filter((s) => s.key === status) : INQUIRY_STATUS_OPTIONS;

	const update = (patch) => {
		const next = new URLSearchParams(params);
		for (const [k, v] of Object.entries(patch)) {
			if (v) next.set(k, v);
			else next.delete(k);
		}
		setParams(next, { replace: true });
	};

	return (
		<>
			<Helmet>
				<title>Pipeline | Advance Suite demo</title>
			</Helmet>
			<div className="flex flex-wrap items-end justify-between gap-4">
				<div>
					<p className="eyebrow text-brass">Owner dashboard · demo data</p>
					<h1 className="mt-2 font-display text-4xl">Pipeline</h1>
				</div>
				<div className="flex flex-wrap items-center gap-2">
					<form
						role="search"
						onSubmit={(e) => {
							e.preventDefault();
							update({ q: query.trim() });
						}}
						className="flex items-center border border-line bg-surface"
					>
						<label htmlFor="owner-search" className="sr-only">
							Search by reference, company or email
						</label>
						<input
							id="owner-search"
							value={query}
							onChange={(e) => setQuery(e.target.value)}
							placeholder="Reference, company or email"
							className="w-56 bg-transparent px-3 py-2 text-sm outline-none"
							data-testid="owner-search"
						/>
						<button type="submit" className="px-3 text-ink-muted hover:text-ink" aria-label="Search">
							<Search className="size-4" aria-hidden />
						</button>
					</form>
					<label className="flex items-center gap-2 text-sm text-ink-muted">
						Show
						<select
							value={status}
							onChange={(e) => update({ status: e.target.value })}
							className="border border-line bg-surface px-2 py-2 text-ink"
							data-testid="owner-status-filter"
						>
							<option value="">Every status</option>
							{INQUIRY_STATUS_OPTIONS.map((s) => (
								<option key={s.key} value={s.key}>
									{s.label}
								</option>
							))}
						</select>
					</label>
				</div>
			</div>

			{isLoading ? (
				<Skeleton className="mt-8 h-96 w-full" />
			) : isError || !data ? (
				<p className="py-16 text-center text-ink-muted">The pipeline could not load.</p>
			) : (
				<div
					className="-mx-4 mt-8 overflow-x-auto px-4 pb-4"
					aria-busy={isFetching || undefined}
					data-testid="owner-board"
				>
					<div className="flex min-w-max gap-3">
						{columns.map((col) => {
							const items = data.filter((i) => i.status === col.key);
							return (
								<section
									key={col.key}
									aria-labelledby={`col-${col.key}`}
									className="w-64 shrink-0 border border-line bg-surface p-3"
									data-testid={`owner-column-${col.key}`}
								>
									<h2
										id={`col-${col.key}`}
										className="flex items-center justify-between text-xs uppercase tracking-[0.14em]"
									>
										{col.label} <span className="tabular-nums text-ink-muted">{items.length}</span>
									</h2>
									{items.length ? (
										<ul className="mt-3 space-y-2">
											{items.map((i) => (
												<InquiryCard key={i.reference} inquiry={i} />
											))}
										</ul>
									) : (
										<p className="mt-3 text-xs text-ink-muted">Nothing here.</p>
									)}
								</section>
							);
						})}
					</div>
				</div>
			)}
		</>
	);
}
