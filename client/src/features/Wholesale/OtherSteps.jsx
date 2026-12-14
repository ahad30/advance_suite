import { Check, FileText, Paperclip, Trash2 } from "lucide-react";
import { useId, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { Link } from "react-router-dom";
import Badge from "@/components/Badge/Badge";
import Button from "@/components/Button/Button";
import Checkbox from "@/components/Checkbox/Checkbox";
import { CONTROL_CLASSES } from "@/components/Field/fieldIds";
import Input from "@/components/Input/Input";
import Select from "@/components/Select/Select";
import PackagingPreview from "@/features/Studio/PackagingPreview";
import { addAttachment, removeAttachment, setCompanyField, setOption, toggleSample } from "@/features/Wholesale/quoteSlice";
import { useRemoveQuoteAttachmentMutation, useUploadQuoteAttachmentMutation } from "@/features/Wholesale/wholesaleApi";
import { BUSINESS_TYPES } from "@/utils/constants";
import { cn } from "@/utils/helpers";
import { labelOf, LABEL_PLACEMENTS, LABEL_STYLES, PACKAGING } from "@/utils/studioConfig";

const ACCEPT = ".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg";
const kb = (bytes) =>
	bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;

/** Step 4: brand label and packaging for the whole order. @param {{ draft: import("./quoteSlice").QuoteDraft }} props */
export function LabelStep({ draft }) {
	const dispatch = useDispatch();
	const set = (name) => (value) => dispatch(setOption({ name, value }));
	const designs = draft.lines.filter((l) => l.customisation?.privateLabel);
	return (
		<div className="space-y-6">
			<div className="space-y-4 border border-line bg-bg p-5">
				<Checkbox
					label="Sew our own brand label into the garments"
					checked={draft.options.privateLabel}
					onCheckedChange={set("privateLabel")}
					data-testid="quote-option-private-label"
				/>
				<Checkbox
					label="Pack the order in our own branded packaging"
					checked={draft.options.customPackaging}
					onCheckedChange={set("customPackaging")}
					data-testid="quote-option-packaging"
				/>
			</div>
			{designs.length > 0 ? (
				<ul className="grid gap-4 sm:grid-cols-2">
					{designs.map((line) => {
						const pl = line.customisation.privateLabel;
						return (
							<li key={line.id} className="border border-line bg-bg">
								<PackagingPreview packaging={pl.packaging} brand={pl.brand} labelStyle={pl.labelStyle} />
								<div className="space-y-1 border-t border-line p-4 text-sm">
									<p className="font-medium">{pl.brand || "Brand name to follow"}</p>
									<p className="text-ink-muted">
										{labelOf(LABEL_STYLES, pl.labelStyle)},{" "}
										{labelOf(LABEL_PLACEMENTS, pl.placement).toLowerCase()},{" "}
										{labelOf(PACKAGING, pl.packaging).toLowerCase()}
									</p>
								</div>
							</li>
						);
					})}
				</ul>
			) : (
				<p className="text-sm text-ink-muted">
					Want to see the label and packaging first? Turn on Private label in the{" "}
					<Link to="/suit-studio#private-label" className="link-underline">
						Suit Studio
					</Link>
					; the concept comes across with the design.
				</p>
			)}
			<p className="text-xs text-ink-muted">
				Label and packaging previews are illustrative concepts. Artwork and finishes are agreed during the quotation.
			</p>
		</div>
	);
}

/**
 * A grid of cloths to tick for samples.
 * @param {{ fabrics: { slug: string, name: string, weave: string, swatchImage?: string | null }[], selected: string[], max: number, testId: string }} props
 */
export function SampleChooser({ fabrics, selected, max, testId }) {
	const dispatch = useDispatch();
	return (
		<fieldset>
			<legend className="mb-3 flex w-full justify-between text-sm font-medium">
				<span>Cloths to sample</span>
				<span className="font-normal tabular-nums text-ink-muted" data-testid={`${testId}-count`}>
					{selected.length} of {max}
				</span>
			</legend>
			<ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
				{fabrics.map((f) => {
					const on = selected.includes(f.slug);
					const disabled = !on && selected.length >= max;
					return (
						<li key={f.slug}>
							<button
								type="button"
								aria-pressed={on}
								disabled={disabled}
								onClick={() => dispatch(toggleSample(f.slug))}
								className={cn(
									"relative flex w-full flex-col border bg-bg text-left transition-colors disabled:opacity-40",
									on ? "border-ink ring-1 ring-ink" : "border-line hover:border-ink-muted",
								)}
								data-testid={`${testId}-${f.slug}`}
							>
								<span className="block aspect-[5/3] w-full overflow-hidden bg-surface-2">
									{f.swatchImage && (
										<img src={f.swatchImage} alt="" loading="lazy" className="h-full w-full object-cover" />
									)}
								</span>
								<span className="block p-3">
									<span className="block text-sm font-medium">{f.name}</span>
									<span className="block text-xs text-ink-muted">{f.weave}</span>
								</span>
								{on && (
									<span className="absolute right-2 top-2 grid size-6 place-items-center bg-ink text-bg">
										<Check className="size-3.5" aria-hidden="true" />
									</span>
								)}
							</button>
						</li>
					);
				})}
			</ul>
		</fieldset>
	);
}

/**
 * Step 5: cloth samples to send ahead of the order, and reference files.
 * @param {{ draft: import("./quoteSlice").QuoteDraft, fabrics: any[], rules: import("@/utils/quoteRules").WholesaleRules }} props
 */
export function FilesStep({ draft, fabrics, rules }) {
	const dispatch = useDispatch();
	const inputRef = useRef(/** @type {HTMLInputElement | null} */ (null));
	const [upload, { isLoading: uploading }] = useUploadQuoteAttachmentMutation();
	const [remove] = useRemoveQuoteAttachmentMutation();
	const [error, setError] = useState("");
	const limits = rules.attachments;
	const used = draft.attachments.reduce((s, a) => s + a.size, 0);

	const onFile = async (e) => {
		const file = e.target.files?.[0];
		e.target.value = "";
		if (!file) return;
		setError("");
		if (draft.attachments.length >= limits.maxFiles) return setError(`Up to ${limits.maxFiles} files per request.`);
		if (file.size > limits.maxFileBytes) return setError(`Each file can be up to ${kb(limits.maxFileBytes)}.`);
		if (used + file.size > limits.maxTotalBytes)
			return setError(`All files together can be up to ${kb(limits.maxTotalBytes)}.`);
		try {
			dispatch(addAttachment(await upload(file).unwrap()));
		} catch (err) {
			const errors = err?.data?.errors;
			setError(
				errors ? Object.values(errors).flat()[0] : (err?.data?.message ?? "The file could not be uploaded. Try again."),
			);
		}
	};

	return (
		<div className="space-y-8">
			<div className="space-y-4">
				<Checkbox
					label="Send cloth samples before production"
					checked={draft.options.samplesFirst}
					onCheckedChange={(value) => dispatch(setOption({ name: "samplesFirst", value }))}
					data-testid="quote-option-samples-first"
				/>
				<SampleChooser fabrics={fabrics} selected={draft.samples} max={rules.maxSampleFabrics} testId="quote-sample" />
			</div>

			<div className="space-y-4 border-t border-line pt-8">
				<div>
					<h3 className="text-sm font-medium">Reference files</h3>
					<p className="mt-1 text-sm text-ink-muted">
						Tech packs, logos or photos: PDF, PNG or JPEG, up to {limits.maxFiles} files, {kb(limits.maxFileBytes)}{" "}
						each and {kb(limits.maxTotalBytes)} in all. Files are checked by type and content and kept privately with
						the request. That check is not a virus scan.
					</p>
				</div>
				{draft.attachments.length > 0 && (
					<ul className="divide-y divide-line border-y border-line" data-testid="quote-attachments">
						{draft.attachments.map((a) => (
							<li key={a.id} className="flex items-center gap-3 py-3 text-sm">
								<FileText className="size-4 shrink-0 text-ink-muted" aria-hidden="true" />
								<span className="min-w-0 flex-1 truncate">{a.name}</span>
								<span className="tabular-nums text-ink-muted">{kb(a.size)}</span>
								<button
									type="button"
									aria-label={`Remove ${a.name}`}
									onClick={() => {
										dispatch(removeAttachment(a.id));
										remove(a.id);
									}}
									className="grid size-9 place-items-center text-ink-muted hover:text-danger"
									data-testid="quote-attachment-remove"
								>
									<Trash2 className="size-4" aria-hidden="true" />
								</button>
							</li>
						))}
					</ul>
				)}
				<input
					ref={inputRef}
					type="file"
					accept={ACCEPT}
					onChange={onFile}
					className="sr-only"
					tabIndex={-1}
					aria-hidden="true"
					data-testid="quote-file-input"
				/>
				<Button
					variant="outline"
					onClick={() => inputRef.current?.click()}
					loading={uploading}
					disabled={draft.attachments.length >= limits.maxFiles}
					data-testid="quote-upload"
				>
					<Paperclip className="size-4" aria-hidden="true" /> Attach a file
				</Button>
				{error && (
					<p role="alert" className="text-sm text-danger" data-testid="quote-upload-error">
						{error}
					</p>
				)}
			</div>
		</div>
	);
}

/**
 * Company, contact and delivery details.
 * @param {{ draft: import("./quoteSlice").QuoteDraft, errors: Record<string, string>, rules: import("@/utils/quoteRules").WholesaleRules }} props
 */
export function CompanyStep({ draft, errors, rules }) {
	const dispatch = useDispatch();
	const notesId = useId();
	const field = (name) => ({
		value: draft.company[name] ?? "",
		onChange: (e) => dispatch(setCompanyField({ name, value: e.target.value })),
		error: errors[name],
		"data-testid": `quote-company-${name}`,
	});
	const option = (name) => ({
		value: draft.options[name] ?? "",
		onChange: (e) => dispatch(setOption({ name, value: e.target.value })),
		error: errors[name],
		"data-testid": `quote-${name}`,
	});
	return (
		<div className="space-y-8">
			<div className="grid gap-5 sm:grid-cols-2">
				<Input label="Company" required autoComplete="organization" maxLength={160} {...field("company")} />
				<Select
					label="Business type"
					required
					placeholder="Choose one"
					options={BUSINESS_TYPES.map((b) => ({ value: b.key, label: b.label }))}
					{...field("businessType")}
				/>
				<Input label="Contact name" required autoComplete="name" maxLength={120} {...field("contactName")} />
				<Input
					label="Email"
					type="email"
					required
					autoComplete="email"
					inputMode="email"
					maxLength={160}
					{...field("email")}
				/>
				<Input label="Phone" hint="Optional" type="tel" autoComplete="tel" maxLength={30} {...field("phone")} />
				<Input label="Website" hint="Optional" type="url" autoComplete="url" maxLength={200} {...field("website")} />
				<Input label="Country" hint="Delivery country" autoComplete="country-name" maxLength={80} {...field("country")} />
				<Input label="City" hint="Optional" autoComplete="address-level2" maxLength={120} {...field("city")} />
			</div>
			<div className="grid gap-5 border-t border-line pt-8 sm:grid-cols-2">
				<Input
					label="Needed by"
					hint="Optional target date"
					type="date"
					min={new Date().toISOString().slice(0, 10)}
					{...option("deadline")}
				/>
				<Select
					label="Quote currency"
					options={rules.currencies.map((c) => ({ value: c, label: c }))}
					{...option("currency")}
				/>
				<div className="sm:col-span-2">
					<label htmlFor={notesId} className="mb-2 block text-sm font-medium">
						Anything else <span className="font-normal text-ink-muted">(optional)</span>
					</label>
					<textarea
						id={notesId}
						rows={4}
						maxLength={4000}
						value={draft.options.notes}
						onChange={(e) => dispatch(setOption({ name: "notes", value: e.target.value }))}
						className={cn(CONTROL_CLASSES, "h-auto py-3")}
						data-testid="quote-notes"
					/>
				</div>
			</div>
			<p className="flex items-start gap-3 text-xs text-ink-muted">
				<Badge tone="neutral" className="shrink-0">
					Privacy
				</Badge>
				These details are used only to answer this request. They are stored with the request on this prototype&apos;s own
				database, never shown publicly and never added to links.
			</p>
		</div>
	);
}
