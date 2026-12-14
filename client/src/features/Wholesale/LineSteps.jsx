import { Palette, Plus, Trash2 } from "lucide-react";
import { useId, useState } from "react";
import { useDispatch } from "react-redux";
import { Link } from "react-router-dom";
import Badge from "@/components/Badge/Badge";
import Button from "@/components/Button/Button";
import { CONTROL_CLASSES } from "@/components/Field/fieldIds";
import Input from "@/components/Input/Input";
import Select from "@/components/Select/Select";
import SizeMatrix from "@/components/SizeMatrix/SizeMatrix";
import { lineName } from "@/features/Wholesale/quoteSteps";
import { addLine, removeLine, setLineSizes, updateLine } from "@/features/Wholesale/quoteSlice";
import { cn } from "@/utils/helpers";
import { lineTotal, sizesFor } from "@/utils/quoteRules";

/**
 * @typedef {object} LineStepProps
 * @property {import("./quoteSlice").QuoteLine[]} lines
 * @property {{ slug: string, name: string }[]} categories
 * @property {{ slug: string, name: string, swatchImage?: string | null, weave: string }[]} fabrics
 * @property {import("@/utils/quoteRules").WholesaleRules} rules
 */

const categoryName = (categories, slug) => categories.find((c) => c.slug === slug)?.name ?? slug;

/** A small header naming the line, shared by every per-line card. */
function LineHeading({ line, index, categories, aside }) {
	return (
		<div className="flex flex-wrap items-start justify-between gap-3">
			<div className="flex min-w-0 items-center gap-3">
				<span className="grid size-8 shrink-0 place-items-center border border-line text-xs tabular-nums text-ink-muted">
					{index + 1}
				</span>
				<div className="min-w-0">
					<p className="truncate font-medium">{lineName(line, index)}</p>
					<p className="truncate text-xs text-ink-muted">
						{categoryName(categories, line.categorySlug)}
						{line.fabricName ? ` · ${line.fabricName}` : ""}
					</p>
				</div>
				{line.source === "studio" && <Badge tone="neutral">Studio</Badge>}
			</div>
			{aside}
		</div>
	);
}

/** Step 1: which garments the order is for. @param {LineStepProps} props */
export function GarmentsStep({ lines, categories, rules }) {
	const dispatch = useDispatch();
	const [category, setCategory] = useState("suits");
	const full = lines.length >= rules.maxLines;
	return (
		<div className="space-y-6">
			{lines.length === 0 ? (
				<p className="border border-dashed border-line p-6 text-sm text-ink-muted" data-testid="quote-lines-empty">
					No garments yet. Add a garment type below, or design a suit in the Suit Studio and bring it here.
				</p>
			) : (
				<ul className="space-y-3" data-testid="quote-lines">
					{lines.map((line, i) => (
						<li key={line.id} className="border border-line bg-bg p-4" data-testid="quote-line">
							<LineHeading
								line={line}
								index={i}
								categories={categories}
								aside={
									<div className="flex items-center gap-1">
										{line.source === "studio" && (
											<Button
												to={`/suit-studio?line=${encodeURIComponent(line.id)}`}
												variant="link"
												size="sm"
												data-testid="quote-line-edit-studio"
											>
												Edit design
											</Button>
										)}
										<button
											type="button"
											onClick={() => dispatch(removeLine(line.id))}
											aria-label={`Remove ${lineName(line, i)}`}
											className="grid size-10 place-items-center text-ink-muted hover:text-danger"
											data-testid="quote-line-remove"
										>
											<Trash2 className="size-4" aria-hidden="true" />
										</button>
									</div>
								}
							/>
							{line.style && <p className="mt-3 text-sm text-ink-muted">{line.style}</p>}
						</li>
					))}
				</ul>
			)}

			<div className="grid gap-4 border border-line bg-surface p-5 sm:grid-cols-[1fr_auto] sm:items-end">
				<Select
					label="Add a garment type"
					options={categories.map((c) => ({ value: c.slug, label: c.name }))}
					value={category}
					onChange={(e) => setCategory(e.target.value)}
					data-testid="quote-add-category"
				/>
				<Button
					variant="outline"
					className="h-12"
					disabled={full || !category}
					onClick={() => dispatch(addLine({ categorySlug: category, sizes: {}, source: "manual" }))}
					data-testid="quote-add-line"
				>
					<Plus className="size-4" aria-hidden="true" /> Add garment
				</Button>
				{full && (
					<p className="text-xs text-ink-muted sm:col-span-2">
						Up to {rules.maxLines} garment lines per request (demonstration limit).
					</p>
				)}
			</div>

			<Link
				to="/suit-studio"
				className="group flex items-center gap-4 border border-ink p-5 transition-colors hover:bg-ink hover:text-bg"
				data-testid="quote-open-studio"
			>
				<Palette className="size-6 shrink-0 text-brass" aria-hidden="true" />
				<span>
					<span className="block font-medium">Design a suit in the Suit Studio</span>
					<span className="block text-sm text-ink-muted group-hover:text-bg/80">
						Cloth, cut, lining, label and packaging, then back here with one click.
					</span>
				</span>
			</Link>
		</div>
	);
}

/** Step 2: the cloth and style of each line. @param {LineStepProps} props */
export function FabricStep({ lines, categories, fabrics }) {
	const dispatch = useDispatch();
	const notesId = useId();
	const patch = (id, value) => dispatch(updateLine({ id, patch: value }));
	if (!lines.length) return <p className="text-sm text-ink-muted">Add a garment first.</p>;
	return (
		<ul className="space-y-5">
			{lines.map((line, i) => (
				<li key={line.id} className="space-y-5 border border-line bg-bg p-5">
					<LineHeading line={line} index={i} categories={categories} />
					{line.source === "studio" ? (
						<div className="flex flex-wrap items-center justify-between gap-3 bg-surface p-4 text-sm">
							<p>
								<span className="text-ink-muted">Designed in the Studio: </span>
								{line.style}
							</p>
							<Button to={`/suit-studio?line=${encodeURIComponent(line.id)}`} variant="link" size="sm">
								Change in the Studio
							</Button>
						</div>
					) : (
						<div className="grid gap-5 sm:grid-cols-2">
							<Select
								label="Cloth"
								placeholder="To be advised"
								options={fabrics.map((f) => ({ value: f.slug, label: `${f.name} (${f.weave})` }))}
								value={line.fabricSlug ?? ""}
								onChange={(e) => {
									const f = fabrics.find((x) => x.slug === e.target.value);
									patch(line.id, {
										fabricSlug: f?.slug,
										fabricName: f?.name,
										swatchImage: f?.swatchImage ?? undefined,
									});
								}}
								data-testid={`quote-line-${i}-fabric`}
							/>
							<Input
								label="Colour"
								hint="Optional"
								value={line.colour ?? ""}
								maxLength={60}
								onChange={(e) => patch(line.id, { colour: e.target.value })}
								data-testid={`quote-line-${i}-colour`}
							/>
							<Input
								label="Style"
								hint="e.g. two-button, notch lapel, flat-front trousers"
								value={line.style ?? ""}
								maxLength={160}
								onChange={(e) => patch(line.id, { style: e.target.value })}
								className="sm:col-span-2"
								data-testid={`quote-line-${i}-style`}
							/>
						</div>
					)}
					<div>
						<label htmlFor={`${notesId}-${i}`} className="mb-2 block text-sm font-medium">
							Notes for this line <span className="font-normal text-ink-muted">(optional)</span>
						</label>
						<textarea
							id={`${notesId}-${i}`}
							rows={2}
							maxLength={1000}
							value={line.notes ?? ""}
							onChange={(e) => patch(line.id, { notes: e.target.value })}
							className={cn(CONTROL_CLASSES, "h-auto py-3")}
						/>
					</div>
				</li>
			))}
		</ul>
	);
}

/** Step 3: quantity per size for each line. @param {LineStepProps} props */
export function SizesStep({ lines, categories, rules }) {
	const dispatch = useDispatch();
	if (!lines.length) return <p className="text-sm text-ink-muted">Add a garment first.</p>;
	return (
		<div className="space-y-5">
			<p className="text-sm text-ink-muted">
				Demonstration minimums: {rules.minPiecesPerLine} pieces per garment line and {rules.minPiecesPerSize} per size
				ordered. The owner confirms the real minimums in the quotation.
			</p>
			<ul className="space-y-5">
				{lines.map((line, i) => (
					<li key={line.id} className="space-y-5 border border-line bg-bg p-5" data-testid={`quote-sizes-line-${i}`}>
						<LineHeading
							line={line}
							index={i}
							categories={categories}
							aside={<span className="text-sm tabular-nums text-ink-muted">{lineTotal(line.sizes)} pieces</span>}
						/>
						<SizeMatrix
							sizes={sizesFor(line.categorySlug)}
							value={line.sizes}
							onChange={(sizes) => dispatch(setLineSizes({ id: line.id, sizes }))}
							rules={rules}
							testId={`quote-line-${i}-sizes`}
						/>
					</li>
				))}
			</ul>
		</div>
	);
}
