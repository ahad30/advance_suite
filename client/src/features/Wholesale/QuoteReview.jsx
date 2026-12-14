import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { useDispatch } from "react-redux";
import Badge from "@/components/Badge/Badge";
import Button from "@/components/Button/Button";
import { draftPieces, lineName } from "@/features/Wholesale/quoteSteps";
import { dismissReceipt, setStep } from "@/features/Wholesale/quoteSlice";
import { BUSINESS_TYPES } from "@/utils/constants";
import { formatMoney } from "@/utils/formatters";
import { labelOf } from "@/utils/studioConfig";
import { lineTotal, tierFor } from "@/utils/quoteRules";
import { unitPrice, volumePrice } from "@/utils/studioPricing";

/** One reviewed section with its Edit button. */
function ReviewBlock({ title, stepIndex, problems, children, testId }) {
	const dispatch = useDispatch();
	return (
		<section className="border border-line bg-bg p-5" data-testid={testId}>
			<div className="flex items-center justify-between gap-3">
				<h3 className="font-display text-xl">{title}</h3>
				{stepIndex !== undefined && (
					<Button variant="link" size="sm" onClick={() => dispatch(setStep(stepIndex))} data-testid={`${testId}-edit`}>
						Edit
					</Button>
				)}
			</div>
			{problems?.length > 0 && (
				<ul className="mt-3 space-y-1 text-sm text-danger">
					{problems.map((p) => (
						<li key={p} className="flex items-start gap-2">
							<AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
							{p}
						</li>
					))}
				</ul>
			)}
			<div className="mt-4 text-sm">{children}</div>
		</section>
	);
}

const sizeText = (sizes) =>
	Object.entries(sizes ?? {})
		.filter(([, q]) => q > 0)
		.map(([s, q]) => `${s} × ${q}`)
		.join(", ");

/**
 * The final step: everything in the request, each part editable, with an illustrative estimate for Studio designs.
 * @param {{ draft: import("./quoteSlice").QuoteDraft, steps: import("./quoteSteps").QuoteStep[], problems: Record<string, string[]>, fabrics: any[], categories: any[], wholesale: any }} props
 */
export function ReviewStep({ draft, steps, problems, fabrics, categories, wholesale }) {
	const at = (key) => {
		const i = steps.findIndex((s) => s.key === key);
		return i === -1 ? undefined : i;
	};
	const fabricName = (slug) => fabrics.find((f) => f.slug === slug)?.name ?? slug;
	const samplesOnly = draft.requestType === "samples";
	const pieces = draftPieces(draft);
	const tier = tierFor(pieces, wholesale.bulkTiers);
	const c = draft.company;

	return (
		<div className="space-y-4">
			{samplesOnly ? (
				<ReviewBlock
					title="Cloths to sample"
					stepIndex={at("samples")}
					problems={problems.samples}
					testId="quote-review-samples"
				>
					{draft.samples.length ? (
						draft.samples.map(fabricName).join(", ")
					) : (
						<span className="text-ink-muted">None chosen</span>
					)}
					<p className="mt-2 text-xs text-ink-muted">
						A sample request needs no garment order and no minimum quantity.
					</p>
				</ReviewBlock>
			) : (
				<ReviewBlock
					title={`Garments · ${pieces} pieces`}
					stepIndex={at("garments")}
					problems={[...(problems.garments ?? []), ...(problems.sizes ?? [])]}
					testId="quote-review-lines"
				>
					<ul className="divide-y divide-line">
						{draft.lines.map((line, i) => {
							const studio = line.customisation?.studio;
							const fabric = fabrics.find((f) => f.slug === line.fabricSlug);
							const price =
								studio && wholesale
									? unitPrice(studio, fabric, wholesale.pricing, line.customisation.privateLabel)
									: null;
							const total = lineTotal(line.sizes);
							const volume = price && total ? volumePrice(price.unit, total, wholesale.bulkTiers) : null;
							return (
								<li key={line.id} className="py-3 first:pt-0 last:pb-0" data-testid="quote-review-line">
									<div className="flex flex-wrap justify-between gap-2">
										<p className="font-medium">
											{lineName(line, i)}
											<span className="font-normal text-ink-muted">
												{" "}
												·{" "}
												{categories.find((x) => x.slug === line.categorySlug)?.name ?? line.categorySlug}
											</span>
										</p>
										<p className="tabular-nums">{total} pcs</p>
									</div>
									<p className="mt-1 text-ink-muted">
										{[
											line.fabricName ??
												(line.fabricSlug ? fabricName(line.fabricSlug) : "Cloth to be advised"),
											line.colour,
											line.style,
										]
											.filter(Boolean)
											.join(" · ")}
									</p>
									<p className="mt-1 text-xs text-ink-muted">{sizeText(line.sizes) || "No sizes yet"}</p>
									{volume && (
										<p className="mt-2 text-xs">
											Illustrative estimate: {formatMoney(volume.perPiece)} each,{" "}
											{formatMoney(volume.perPiece * total)} for the line{" "}
											<Badge tone="neutral" className="ml-1">
												Demo pricing
											</Badge>
										</p>
									)}
								</li>
							);
						})}
					</ul>
					{tier && (
						<p className="mt-4 text-xs text-ink-muted">
							This quantity reaches the {tier.discountPct}% demonstration volume tier.
						</p>
					)}
				</ReviewBlock>
			)}

			{!samplesOnly && (
				<ReviewBlock
					title="Label, packaging and files"
					stepIndex={at("label")}
					problems={problems.files}
					testId="quote-review-options"
				>
					<dl className="grid gap-2 sm:grid-cols-2">
						<div>
							<dt className="text-ink-muted">Private label</dt>
							<dd>{draft.options.privateLabel ? "Yes" : "No"}</dd>
						</div>
						<div>
							<dt className="text-ink-muted">Custom packaging</dt>
							<dd>{draft.options.customPackaging ? "Yes" : "No"}</dd>
						</div>
						<div>
							<dt className="text-ink-muted">Samples</dt>
							<dd>
								{draft.samples.length ? draft.samples.map(fabricName).join(", ") : "None"}
								{draft.options.samplesFirst ? ", before production" : ""}
							</dd>
						</div>
						<div>
							<dt className="text-ink-muted">Files</dt>
							<dd>{draft.attachments.length ? draft.attachments.map((a) => a.name).join(", ") : "None"}</dd>
						</div>
					</dl>
				</ReviewBlock>
			)}

			<ReviewBlock
				title="Company and delivery"
				stepIndex={at("company")}
				problems={problems.company}
				testId="quote-review-company"
			>
				<dl className="grid gap-2 sm:grid-cols-2">
					<div>
						<dt className="text-ink-muted">Company</dt>
						<dd>
							{c.company || "—"}
							{c.businessType ? `, ${labelOf(BUSINESS_TYPES, c.businessType).toLowerCase()}` : ""}
						</dd>
					</div>
					<div>
						<dt className="text-ink-muted">Contact</dt>
						<dd className="break-words">{[c.contactName, c.email].filter(Boolean).join(", ") || "—"}</dd>
					</div>
					<div>
						<dt className="text-ink-muted">Delivery</dt>
						<dd>{[c.city, c.country].filter(Boolean).join(", ") || "—"}</dd>
					</div>
					<div>
						<dt className="text-ink-muted">Needed by · currency</dt>
						<dd>
							{draft.options.deadline || "No date"} · {draft.options.currency}
						</dd>
					</div>
				</dl>
			</ReviewBlock>
		</div>
	);
}

/**
 * Shown once the server has stored the request.
 * @param {{ receipt: import("./wholesaleApi").InquiryReceipt }} props
 */
export function QuoteReceipt({ receipt }) {
	const dispatch = useDispatch();
	return (
		<div
			className="mx-auto max-w-2xl border border-ink bg-bg p-8 text-center md:p-12"
			role="status"
			data-testid="quote-receipt"
		>
			<CheckCircle2 className="mx-auto size-10 text-success" aria-hidden="true" />
			<h2 className="mt-5 font-display text-display-sm">
				{receipt.duplicate ? "We already have this request" : "Request received"}
			</h2>
			<p className="mt-3 text-ink-muted">Keep this reference for any follow-up:</p>
			<p className="mt-2 font-display text-4xl tracking-wide tabular-nums" data-testid="quote-reference">
				{receipt.reference}
			</p>
			<dl className="mx-auto mt-8 grid max-w-md grid-cols-3 gap-4 border-y border-line py-5 text-sm">
				<div>
					<dt className="text-ink-muted">{receipt.requestType === "samples" ? "Cloths" : "Pieces"}</dt>
					<dd className="mt-1 font-display text-2xl tabular-nums" data-testid="quote-receipt-pieces">
						{receipt.requestType === "samples" ? receipt.sampleCount : receipt.totalPieces}
					</dd>
				</div>
				<div>
					<dt className="text-ink-muted">Lines</dt>
					<dd className="mt-1 font-display text-2xl tabular-nums">{receipt.lineCount}</dd>
				</div>
				<div>
					<dt className="text-ink-muted">Files</dt>
					<dd className="mt-1 font-display text-2xl tabular-nums">{receipt.attachmentCount}</dd>
				</div>
			</dl>
			<p className="mx-auto mt-6 max-w-md text-sm text-ink-muted">
				In this demonstration the request is stored in the prototype&apos;s local database. The owner&apos;s inbox and
				replies arrive with the owner dashboard in the next phase; no email is sent.
			</p>
			<div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
				<Button onClick={() => dispatch(dismissReceipt())} data-testid="quote-start-another">
					Start another request
				</Button>
				<Button to="/" variant="outline">
					Back to the home page
				</Button>
			</div>
		</div>
	);
}
