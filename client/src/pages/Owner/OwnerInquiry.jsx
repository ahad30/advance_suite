import { ArrowLeft, Paperclip } from "lucide-react";
import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { Link, useParams } from "react-router-dom";
import Button from "@/components/Button/Button";
import Skeleton from "@/components/Skeleton/Skeleton";
import { API_BASE_URL } from "@/features/API/apiSlice";
import {
	attachmentUrl,
	useAddInquiryNoteMutation,
	useGetOwnerInquiryQuery,
	useMoveInquiryMutation,
	useSetInquiryFollowUpMutation,
} from "@/features/Owner/ownerApi";
import QuotationEditor from "@/features/Owner/QuotationEditor";
import useToast from "@/Hooks/useToast";
import { BUSINESS_TYPES, labelFor } from "@/utils/constants";
import { formatDate } from "@/utils/formatters";
import { EVENT_LABELS, INQUIRY_STATUS_OPTIONS, inquiryStatusLabel } from "@/utils/ownerLabels";

const timeOf = (value) =>
	new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(
		new Date(value),
	);

const kb = (bytes) => `${Math.max(1, Math.round(bytes / 1024))} KB`;

function describeEvent(e) {
	if (e.type === "status_changed") return `${inquiryStatusLabel(e.fromStatus)} → ${inquiryStatusLabel(e.toStatus)}`;
	return e.note ?? "";
}

function Field({ label, children }) {
	return (
		<div>
			<dt className="text-xs uppercase tracking-[0.12em] text-ink-muted">{label}</dt>
			<dd className="mt-1 break-words">{children || "–"}</dd>
		</div>
	);
}

function Sidebar({ inquiry }) {
	const [note, setNote] = useState("");
	const [followUp, setFollowUp] = useState(inquiry.nextFollowUpAt ?? "");
	const [addNote, { isLoading: noting }] = useAddInquiryNoteMutation();
	const [saveFollowUp, { isLoading: following }] = useSetInquiryFollowUpMutation();
	const toast = useToast();

	const submitNote = async (e) => {
		e.preventDefault();
		if (!note.trim()) return;
		try {
			await addNote({ reference: inquiry.reference, note }).unwrap();
			setNote("");
		} catch (err) {
			toast({ title: err?.data?.message ?? "The note was not saved", tone: "danger" });
		}
	};
	const submitFollowUp = async (date) => {
		try {
			await saveFollowUp({ reference: inquiry.reference, date }).unwrap();
			setFollowUp(date ?? "");
			toast({ title: date ? `Follow-up set for ${formatDate(date)}` : "Follow-up cleared", tone: "success" });
		} catch (err) {
			toast({ title: err?.data?.message ?? "The follow-up was not saved", tone: "danger" });
		}
	};

	return (
		<aside className="space-y-4">
			<section className="border border-line bg-surface p-5" aria-labelledby="follow-title">
				<h2 id="follow-title" className="text-xs uppercase tracking-[0.14em] text-ink-muted">
					Next follow-up
				</h2>
				<div className="mt-3 flex flex-wrap items-center gap-2">
					<label htmlFor="follow-date" className="sr-only">
						Follow-up date
					</label>
					<input
						id="follow-date"
						type="date"
						value={followUp}
						onChange={(e) => setFollowUp(e.target.value)}
						className="border border-line bg-bg px-2 py-1.5 text-sm"
						data-testid="owner-followup-date"
					/>
					<Button
						size="sm"
						loading={following}
						disabled={!followUp}
						onClick={() => submitFollowUp(followUp)}
						data-testid="owner-followup-save"
					>
						Save
					</Button>
					{inquiry.nextFollowUpAt && (
						<button type="button" className="text-sm text-ink-muted underline" onClick={() => submitFollowUp(null)}>
							Clear
						</button>
					)}
				</div>
			</section>

			<section className="border border-line bg-surface p-5" aria-labelledby="history-title">
				<h2 id="history-title" className="text-xs uppercase tracking-[0.14em] text-ink-muted">
					History and notes
				</h2>
				<form onSubmit={submitNote} className="mt-3">
					<label htmlFor="owner-note" className="sr-only">
						Internal note
					</label>
					<textarea
						id="owner-note"
						rows={3}
						value={note}
						onChange={(e) => setNote(e.target.value)}
						placeholder="Internal note (only the owner sees it)"
						className="w-full border border-line bg-bg px-3 py-2 text-sm"
						maxLength={2000}
						data-testid="owner-note-input"
					/>
					<div className="mt-2 flex justify-end">
						<Button size="sm" type="submit" loading={noting} disabled={!note.trim()} data-testid="owner-note-save">
							Add note
						</Button>
					</div>
				</form>
				<ol className="mt-4 space-y-3 border-l border-line pl-4" data-testid="owner-history">
					{inquiry.events.map((e) => (
						<li key={e.id} className="relative text-sm">
							<span className="absolute -left-[1.3rem] top-1.5 size-2 rounded-full bg-brass" aria-hidden />
							<p className="text-xs text-ink-muted">
								{timeOf(e.createdAt)} · {EVENT_LABELS[e.type] ?? e.type} · {e.actorRole}
							</p>
							<p className="mt-0.5">{describeEvent(e)}</p>
							{e.type === "status_changed" && e.note && <p className="mt-0.5 text-ink-muted">“{e.note}”</p>}
						</li>
					))}
				</ol>
			</section>
		</aside>
	);
}

/** /owner/inquiries/:reference: one request in full, with its quotations, history and the owner's notes. */
export default function OwnerInquiry() {
	const { reference = "" } = useParams();
	const { data: inquiry, isLoading, isError, error } = useGetOwnerInquiryQuery(reference);
	const [move, { isLoading: moving }] = useMoveInquiryMutation();
	const toast = useToast();

	if (isLoading) return <Skeleton className="h-96 w-full" />;
	if (isError || !inquiry) {
		return (
			<p className="py-16 text-center text-ink-muted" data-testid="owner-inquiry-missing">
				{error?.status === 404 ? `There is no request ${reference}.` : "This request could not load."}{" "}
				<Link to="/owner/pipeline" className="underline">
					Back to the pipeline
				</Link>
			</p>
		);
	}

	const onMove = async (status) => {
		try {
			await move({ reference, status }).unwrap();
			toast({ title: `Moved to ${inquiryStatusLabel(status)}`, tone: "success" });
		} catch (err) {
			toast({ title: err?.data?.message ?? "The move did not go through", tone: "danger" });
		}
	};

	return (
		<>
			<Helmet>
				<title>{`${inquiry.reference} · ${inquiry.company} | Advance Suite demo`}</title>
			</Helmet>
			<Link to="/owner/pipeline" className="inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink">
				<ArrowLeft className="size-4" aria-hidden /> Pipeline
			</Link>
			<div className="mt-3 flex flex-wrap items-end justify-between gap-4">
				<div>
					<p className="text-sm tracking-[0.08em] text-ink-muted" data-testid="owner-inquiry-reference">
						{inquiry.reference} · received {formatDate(inquiry.createdAt)}
						{inquiry.isDemo ? " · guided demo" : ""}
					</p>
					<h1 className="mt-1 font-display text-4xl">{inquiry.company}</h1>
				</div>
				<label className="flex items-center gap-2 text-sm text-ink-muted">
					Status
					<select
						value={inquiry.status}
						disabled={moving}
						onChange={(e) => onMove(e.target.value)}
						className="border border-line bg-surface px-3 py-2 text-ink"
						data-testid="owner-inquiry-status"
					>
						{INQUIRY_STATUS_OPTIONS.map((s) => (
							<option key={s.key} value={s.key}>
								{s.label}
							</option>
						))}
					</select>
				</label>
			</div>

			<div className="mt-8 grid gap-6 lg:grid-cols-[1fr_22rem]">
				<div className="min-w-0 space-y-6">
					<section className="border border-line bg-surface p-5" aria-labelledby="contact-title">
						<h2 id="contact-title" className="text-xs uppercase tracking-[0.14em] text-ink-muted">
							Buyer
						</h2>
						<dl className="mt-4 grid gap-4 text-sm sm:grid-cols-3">
							<Field label="Contact">{inquiry.contactName}</Field>
							<Field label="Email">{inquiry.email}</Field>
							<Field label="Phone">{inquiry.phone}</Field>
							<Field label="Business">{labelFor(BUSINESS_TYPES, inquiry.businessType)}</Field>
							<Field label="Location">{[inquiry.city, inquiry.country].filter(Boolean).join(", ")}</Field>
							<Field label="Source">{inquiry.utmSource ?? "Direct"}</Field>
							<Field label="Wanted by">{inquiry.deadline ? formatDate(inquiry.deadline) : null}</Field>
							<Field label="Extras">
								{[
									inquiry.privateLabel && "Private label",
									inquiry.customPackaging && "Custom packaging",
									inquiry.samplesFirst && "Samples first",
								]
									.filter(Boolean)
									.join(", ")}
							</Field>
						</dl>
						{inquiry.notes && <p className="mt-4 border-t border-line pt-4 text-sm">“{inquiry.notes}”</p>}
					</section>

					<section className="border border-line bg-surface p-5" aria-labelledby="request-title">
						<h2 id="request-title" className="text-xs uppercase tracking-[0.14em] text-ink-muted">
							{inquiry.requestType === "samples" ? "Sample request" : `Request · ${inquiry.quantity} pieces`}
						</h2>
						{inquiry.lines.length > 0 && (
							<ul className="mt-4 divide-y divide-line" data-testid="owner-inquiry-lines">
								{inquiry.lines.map((l) => (
									<li key={l.id} className="py-3 text-sm">
										<p className="font-medium capitalize">
											{[l.productName ?? l.categorySlug.replace(/-/g, " "), l.fabricName, l.colour]
												.filter(Boolean)
												.join(" · ")}
											<span className="ml-2 font-normal text-ink-muted">{l.quantity} pieces</span>
										</p>
										{l.style && <p className="text-ink-muted">{l.style}</p>}
										<p className="mt-1 flex flex-wrap gap-1.5">
											{Object.entries(l.sizeBreakdown)
												.filter(([, n]) => n > 0)
												.map(([size, n]) => (
													<span
														key={size}
														className="border border-line px-1.5 py-0.5 text-xs tabular-nums"
													>
														{size} × {n}
													</span>
												))}
										</p>
										{l.notes && <p className="mt-1 text-ink-muted">“{l.notes}”</p>}
									</li>
								))}
							</ul>
						)}
						{inquiry.samples.length > 0 && (
							<p className="mt-4 text-sm">
								<span className="text-ink-muted">Fabric samples: </span>
								{inquiry.samples.map((s) => s.fabricName).join(", ")}
							</p>
						)}
						{inquiry.attachments.length > 0 && (
							<ul className="mt-4 flex flex-wrap gap-2" data-testid="owner-inquiry-files">
								{inquiry.attachments.map((a) => (
									<li key={a.id}>
										<a
											href={attachmentUrl(API_BASE_URL, a.id)}
											className="inline-flex items-center gap-1.5 border border-line px-2 py-1 text-sm hover:border-brass"
										>
											<Paperclip className="size-3.5" aria-hidden /> {a.name}
											<span className="text-ink-muted">{kb(a.size)}</span>
										</a>
									</li>
								))}
							</ul>
						)}
					</section>

					<QuotationEditor key={inquiry.reference} inquiry={inquiry} />
				</div>
				<Sidebar key={`${inquiry.reference}-${inquiry.nextFollowUpAt}`} inquiry={inquiry} />
			</div>
		</>
	);
}
