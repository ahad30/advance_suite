import { motion, useReducedMotion } from "motion/react";
import { Check, Link2, RotateCcw, Save, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Helmet } from "react-helmet-async";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import Badge from "@/components/Badge/Badge";
import Button from "@/components/Button/Button";
import Checkbox from "@/components/Checkbox/Checkbox";
import Input from "@/components/Input/Input";
import Modal from "@/components/Modal/Modal";
import OptionGroup from "@/components/OptionGroup/OptionGroup";
import SizeMatrix from "@/components/SizeMatrix/SizeMatrix";
import Skeleton from "@/components/Skeleton/Skeleton";
import { useGetFabricsQuery } from "@/features/Catalog/catalogApi";
import PackagingPreview from "@/features/Studio/PackagingPreview";
import { reviveDesign, SAVED_DESIGNS_KEY, withDesign } from "@/features/Studio/savedDesigns";
import SuitIllustration from "@/features/Studio/SuitIllustration";
import { addLine, selectDraft, setOption, updateLine } from "@/features/Wholesale/quoteSlice";
import { useGetWholesaleRulesQuery } from "@/features/Wholesale/wholesaleApi";
import useLocalStorageState from "@/Hooks/useLocalStorageState";
import useToast from "@/Hooks/useToast";
import { SIZE_GROUPS } from "@/utils/constants";
import { suitabilityOf } from "@/utils/fabricFacets";
import { formatMoney } from "@/utils/formatters";
import { cn } from "@/utils/helpers";
import { lineTotal } from "@/utils/quoteRules";
import {
	applyChoice,
	BREASTED,
	BUTTON_COUNTS,
	BUTTON_MATERIALS,
	cleanBrand,
	cleanMonogram,
	DEFAULT_CONFIG,
	DEFAULT_FABRIC,
	DEFAULT_PRIVATE_LABEL,
	FITS,
	LABEL_PLACEMENTS,
	LABEL_STYLES,
	LAPELS,
	LININGS,
	PACKAGING,
	parseStudioParams,
	POCKETS,
	styleText,
	summaryRows,
	toStudioParams,
	VIEWS,
} from "@/utils/studioConfig";
import { unitPrice, volumePrice } from "@/utils/studioPricing";

const LIBRARY_PARAMS = { limit: 48 };
const INSIDE_CHOICES = new Set(["lining", "monogram"]);
const FRONT_CHOICES = new Set(["lapel", "breasted", "buttons", "material", "pockets", "fabric", "fit"]);
const EXAMPLE_QUANTITY = 100;

const swatchDot = (hex, className) => (
	<span
		aria-hidden="true"
		className={cn("block size-7 rounded-full border border-black/10 shadow-inner", className)}
		style={{ background: hex }}
	/>
);

/** Section heading with a step number, used down the configuration panel. */
function Section({ number, title, children, id, aside }) {
	return (
		<section
			aria-labelledby={`${id}-title`}
			id={id}
			className="scroll-mt-28 border-t border-line py-8 first:border-t-0 first:pt-0"
		>
			<div className="mb-5 flex items-baseline justify-between gap-4">
				<h2 id={`${id}-title`} className="flex items-baseline gap-3 font-display text-2xl">
					<span className="font-sans text-xs tracking-[0.18em] text-brass">{String(number).padStart(2, "0")}</span>
					{title}
				</h2>
				{aside}
			</div>
			<div className="space-y-7">{children}</div>
		</section>
	);
}

/** The Suit Studio: design a two-piece suit on a live illustration, price it illustratively and send it to a wholesale quote. */
export default function SuitStudio() {
	const dispatch = useDispatch();
	const navigate = useNavigate();
	const toast = useToast();
	const reduceMotion = useReducedMotion();
	const [params, setParams] = useSearchParams();
	const draft = useSelector(selectDraft);
	const { data: fabricPage, isLoading: fabricsLoading } = useGetFabricsQuery(LIBRARY_PARAMS);
	const { data: wholesale } = useGetWholesaleRulesQuery();

	const editingLine = draft.lines.find((l) => l.id === params.get("line") && l.customisation?.studio);
	const [initial] = useState(() => {
		if (!editingLine) return parseStudioParams(params);
		const design = reviveDesign({
			id: "line",
			name: "line",
			config: editingLine.customisation.studio,
			privateLabel: editingLine.customisation.privateLabel,
		});
		return { config: design?.config ?? DEFAULT_CONFIG, invalid: [], label: design?.privateLabel, sizes: editingLine.sizes };
	});
	const [rawConfig, setConfig] = useState(initial.config);
	const [linkProblems, setLinkProblems] = useState(initial.invalid);
	const [privateLabel, setPrivateLabel] = useState(initial.label ?? DEFAULT_PRIVATE_LABEL);
	const [sizes, setSizes] = useState(initial.sizes ?? {});
	const [saved, setSaved] = useLocalStorageState(SAVED_DESIGNS_KEY, []);
	const [designName, setDesignName] = useState("");
	const [resetOpen, setResetOpen] = useState(false);
	const [copied, setCopied] = useState(false);
	const [noticeDismissed, setNoticeDismissed] = useState(false);

	const studioFabrics = useMemo(() => (fabricPage?.rows ?? []).filter((f) => suitabilityOf(f).studio), [fabricPage]);
	//? a linked cloth that is not in the library (or not suitable for a suit) falls back to the house cloth
	const fabricUnknown = !fabricsLoading && studioFabrics.length > 0 && !studioFabrics.some((f) => f.slug === rawConfig.fabric);
	const config = useMemo(
		() => (fabricUnknown ? { ...rawConfig, fabric: DEFAULT_FABRIC } : rawConfig),
		[fabricUnknown, rawConfig],
	);
	const fabric = studioFabrics.find((f) => f.slug === config.fabric);
	const savedDesigns = useMemo(() => (Array.isArray(saved) ? saved.map(reviveDesign).filter(Boolean) : []), [saved]);
	const problems = noticeDismissed
		? []
		: [...linkProblems, ...(fabricUnknown && !linkProblems.includes("fabric") ? ["fabric"] : [])];

	useEffect(() => {
		const next = toStudioParams(config);
		if (params.get("line")) next.set("line", params.get("line"));
		if (next.toString() !== params.toString()) setParams(next, { replace: true, preventScrollReset: true });
	}, [config, params, setParams]);

	const choose = (name, value) => {
		setConfig((c) => {
			const next = applyChoice(fabricUnknown ? { ...c, fabric: DEFAULT_FABRIC } : c, { [name]: value });
			if (INSIDE_CHOICES.has(name)) next.view = "inside";
			else if (FRONT_CHOICES.has(name)) next.view = "front";
			return next;
		});
	};
	const setLabel = (patch) => {
		setPrivateLabel((l) => ({ ...l, ...patch }));
		setConfig((c) => ({ ...c, view: "inside" }));
	};

	const pricing = wholesale?.pricing;
	const price = pricing ? unitPrice(config, fabric, pricing, privateLabel) : null;
	const pieces = lineTotal(sizes);
	const volume = price ? volumePrice(price.unit, pieces || EXAMPLE_QUANTITY, wholesale.bulkTiers) : null;
	const rows = summaryRows(config, fabric, privateLabel);

	const customisation = () => ({ studio: config, privateLabel: privateLabel.enabled ? privateLabel : null });

	const sendToQuote = () => {
		const line = {
			categorySlug: "suits",
			fabricSlug: config.fabric,
			fabricName: fabric?.name,
			swatchImage: fabric?.swatchImage ?? undefined,
			style: styleText(config),
			sizes,
			customisation: customisation(),
			source: "studio",
		};
		if (editingLine) dispatch(updateLine({ id: editingLine.id, patch: line }));
		else dispatch(addLine(line));
		if (privateLabel.enabled) {
			dispatch(setOption({ name: "privateLabel", value: true }));
			dispatch(setOption({ name: "customPackaging", value: true }));
		}
		toast({
			title: editingLine ? "Design updated in your quote request" : "Design added to your quote request",
			tone: "success",
		});
		navigate(`/quote?step=${pieces > 0 ? "review" : "sizes"}`);
	};

	const saveDesign = (e) => {
		e.preventDefault();
		const name = designName.trim() || `${fabric?.name ?? "Suit"}, ${config.lapel} lapel`;
		setSaved(
			withDesign(savedDesigns, {
				id: crypto.randomUUID?.() ?? String(Date.now()),
				name,
				config,
				privateLabel,
				savedAt: Date.now(),
			}),
		);
		setDesignName("");
		toast({ title: "Design saved in this browser", tone: "success" });
	};

	const copyLink = async () => {
		const url = `${window.location.origin}/suit-studio?${toStudioParams(config).toString()}`;
		try {
			await navigator.clipboard.writeText(url);
			setCopied(true);
			setTimeout(() => setCopied(false), 2000);
			toast({ title: "Link copied", description: "It carries the style only, never names or quantities." });
		} catch {
			toast({
				title: "Copy the link from the address bar",
				description: "This browser blocked clipboard access.",
				tone: "danger",
			});
		}
	};

	const reset = () => {
		setConfig(DEFAULT_CONFIG);
		setPrivateLabel(DEFAULT_PRIVATE_LABEL);
		setSizes({});
		setLinkProblems([]);
		setNoticeDismissed(true);
		setResetOpen(false);
		toast({ title: "Studio reset to the house default", description: "Saved designs are kept." });
	};

	const previewKey = `${config.view}-${config.lapel}-${config.breasted}-${config.buttons}-${config.fit}`;

	return (
		<>
			<Helmet>
				<title>Suit Studio | Advance Suite</title>
				<meta
					name="description"
					content="Design a suit on a live illustration, choose cloth, cut and details, and add it to a wholesale quote."
				/>
			</Helmet>

			<header className="border-b border-line bg-surface">
				<div className="container-page flex flex-col gap-6 py-10 md:flex-row md:items-end md:justify-between md:py-12">
					<div>
						<p className="eyebrow">Suit Studio</p>
						<h1 className="mt-3 max-w-2xl font-display text-display-sm font-medium text-balance">
							Design the suit. Quote it by the hundred.
						</h1>
						<p className="mt-4 max-w-xl text-ink-muted">
							Choose the cloth, cut and finishing, add your own label, and send the design straight into a wholesale
							quote request.
						</p>
					</div>
					<p
						className="max-w-xs border-l-2 border-brass pl-4 text-xs leading-relaxed text-ink-muted"
						data-testid="studio-disclaimer"
					>
						The drawing is an illustration for discussing a design. It is not a virtual fitting or a photographic
						preview, and prices are illustrative demonstration values.
					</p>
				</div>
			</header>

			{problems.length > 0 && (
				<div className="container-page pt-6">
					<div
						role="status"
						className="flex flex-wrap items-center justify-between gap-3 border border-warning/50 bg-bg px-4 py-3 text-sm"
						data-testid="studio-link-notice"
					>
						<span>
							Part of this link could not be read ({problems.join(", ")}). Those choices were set to the house
							default.
						</span>
						<button
							type="button"
							onClick={() => setNoticeDismissed(true)}
							className="text-xs uppercase tracking-[0.12em] underline-offset-4 hover:underline"
						>
							Dismiss
						</button>
					</div>
				</div>
			)}

			<div className="container-page grid grid-cols-[minmax(0,1fr)] gap-10 pb-28 pt-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-14 lg:pb-20 lg:pt-10">
				<div className="lg:sticky lg:top-24 lg:self-start">
					<div className="relative overflow-hidden bg-[radial-gradient(ellipse_at_50%_35%,#F6F1E7_0%,#E7DFCF_70%,#DCD2BF_100%)]">
						<div
							className="absolute left-4 top-4 z-10 flex border border-ink/15 bg-bg/80 p-1 backdrop-blur"
							role="group"
							aria-label="Preview view"
						>
							{VIEWS.map((v) => (
								<button
									key={v.key}
									type="button"
									aria-pressed={config.view === v.key}
									onClick={() => setConfig((c) => ({ ...c, view: v.key }))}
									className={cn(
										"h-8 px-4 text-[11px] font-medium uppercase tracking-[0.14em] transition-colors",
										config.view === v.key ? "bg-ink text-bg" : "text-ink hover:bg-surface-2",
									)}
									data-testid={`studio-view-${v.key}`}
								>
									{v.label}
								</button>
							))}
						</div>
						<Badge tone="neutral" className="absolute right-4 top-4 z-10">
							Illustration
						</Badge>
						<div className="mx-auto aspect-[600/820] max-h-[62vh] w-full lg:max-h-[calc(100vh-9rem)]">
							{fabricsLoading ? (
								<Skeleton className="h-full w-full" />
							) : (
								<motion.div
									key={previewKey}
									className="h-full w-full"
									initial={reduceMotion ? false : { opacity: 0.35 }}
									animate={{ opacity: 1 }}
									transition={{ duration: 0.25, ease: "easeOut" }}
								>
									<SuitIllustration
										config={config}
										fabric={fabric}
										privateLabel={privateLabel}
										className="h-full w-full"
									/>
								</motion.div>
							)}
						</div>
						<p className="border-t border-ink/10 bg-bg/60 px-4 py-2 text-[11px] text-ink-muted">
							{fabric ? `${fabric.name}, ${fabric.composition}, ${fabric.weightGsm} g/m². ` : ""}Cloth shown from
							its library swatch.
						</p>
					</div>
				</div>

				<div>
					<Section
						number={1}
						title="Cloth"
						id="studio-cloth"
						aside={
							<Link to="/fabrics" className="link-underline text-xs uppercase tracking-[0.12em]">
								Fabric library
							</Link>
						}
					>
						{fabricsLoading ? (
							<Skeleton className="h-40 w-full" />
						) : (
							<OptionGroup
								legend="Cloth"
								hideLegend
								options={studioFabrics.map((f) => ({
									key: f.slug,
									label: f.name,
									note: `${f.weave}, ${f.weightGsm} g/m²`,
								}))}
								value={config.fabric}
								onChange={(v) => choose("fabric", v)}
								testId="studio-fabric"
								className="grid-cols-2 sm:grid-cols-3"
								visual={(o) => {
									const f = studioFabrics.find((x) => x.slug === o.key);
									return (
										<span className="block aspect-[4/3] w-full overflow-hidden bg-surface-2">
											{f?.swatchImage && (
												<img
													src={f.swatchImage}
													alt=""
													loading="lazy"
													decoding="async"
													className="h-full w-full object-cover"
												/>
											)}
										</span>
									);
								}}
							/>
						)}
					</Section>

					<Section number={2} title="Cut" id="studio-cut">
						<OptionGroup
							legend="Lapel"
							options={LAPELS}
							value={config.lapel}
							onChange={(v) => choose("lapel", v)}
							testId="studio-lapel"
							className="grid-cols-3"
						/>
						<OptionGroup
							legend="Front"
							options={BREASTED}
							value={config.breasted}
							onChange={(v) => choose("breasted", v)}
							testId="studio-breasted"
							className="grid-cols-2"
						/>
						<OptionGroup
							legend="Buttons on the front"
							options={BUTTON_COUNTS[config.breasted].map((n) => ({
								key: n,
								label: config.breasted === "double" ? `${n} × ${n / 2}` : `${n} button${n > 1 ? "s" : ""}`,
							}))}
							value={config.buttons}
							onChange={(v) => choose("buttons", v)}
							testId="studio-buttons"
							className="grid-cols-3"
						/>
						<OptionGroup
							legend="Fit"
							options={FITS}
							value={config.fit}
							onChange={(v) => choose("fit", v)}
							testId="studio-fit"
							className="grid-cols-3"
						/>
					</Section>

					<Section number={3} title="Details" id="studio-details">
						<OptionGroup
							legend="Button material"
							options={BUTTON_MATERIALS}
							value={config.material}
							onChange={(v) => choose("material", v)}
							testId="studio-material"
							className="grid-cols-2 sm:grid-cols-4"
							visual={(o) => swatchDot(`radial-gradient(circle at 35% 30%, ${o.colours[0]}, ${o.colours[1]})`)}
						/>
						<OptionGroup
							legend="Pockets"
							options={POCKETS}
							value={config.pockets}
							onChange={(v) => choose("pockets", v)}
							testId="studio-pockets"
							className="grid-cols-3"
						/>
						<OptionGroup
							legend="Lining"
							options={LININGS}
							value={config.lining}
							onChange={(v) => choose("lining", v)}
							testId="studio-lining"
							className="grid-cols-2 sm:grid-cols-4"
							visual={(o) =>
								swatchDot(
									o.accent
										? `radial-gradient(circle at 30% 30%, ${o.accent} 0 2px, transparent 3px) 0 0 / 9px 9px, ${o.hex}`
										: o.hex,
								)
							}
						/>
						<Input
							label="Monogram"
							hint="Up to three initials, embroidered inside. Shown in the inside view; never added to links."
							value={config.monogram}
							onChange={(e) => choose("monogram", cleanMonogram(e.target.value))}
							autoComplete="off"
							className="max-w-xs"
							data-testid="studio-monogram"
						/>
					</Section>

					<Section
						number={4}
						title="Private label"
						id="private-label"
						aside={
							<Badge tone="neutral" className="shrink-0">
								Illustrative concept
							</Badge>
						}
					>
						<Checkbox
							label="Add our own brand label and packaging"
							checked={privateLabel.enabled}
							onCheckedChange={(enabled) => setLabel({ enabled })}
							data-testid="studio-private-label-toggle"
						/>
						{privateLabel.enabled && (
							<div className="space-y-7" data-testid="studio-private-label">
								<Input
									label="Brand name"
									hint="Shown on the label and packaging previews. Kept in this browser; never added to links."
									value={privateLabel.brand}
									onChange={(e) => setLabel({ brand: cleanBrand(e.target.value) })}
									maxLength={24}
									autoComplete="organization"
									data-testid="studio-brand"
								/>
								<OptionGroup
									legend="Label style"
									options={LABEL_STYLES}
									value={privateLabel.labelStyle}
									onChange={(v) => setLabel({ labelStyle: v })}
									testId="studio-label-style"
									className="grid-cols-1 sm:grid-cols-3"
									visual={(o) => swatchDot(o.background, "rounded-none h-5 w-12")}
								/>
								<OptionGroup
									legend="Label placement"
									options={LABEL_PLACEMENTS}
									value={privateLabel.placement}
									onChange={(v) => setLabel({ placement: v })}
									testId="studio-label-placement"
									className="grid-cols-1 sm:grid-cols-3"
								/>
								<div className="grid gap-6 sm:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] sm:items-start">
									<OptionGroup
										legend="Packaging"
										options={PACKAGING}
										value={privateLabel.packaging}
										onChange={(v) => setPrivateLabel((l) => ({ ...l, packaging: v }))}
										testId="studio-packaging"
										className="grid-cols-1"
									/>
									<figure className="border border-line">
										<PackagingPreview
											packaging={privateLabel.packaging}
											brand={privateLabel.brand}
											labelStyle={privateLabel.labelStyle}
										/>
										<figcaption className="border-t border-line px-3 py-2 text-[11px] text-ink-muted">
											Packaging concept, not a production proof. Branding and packaging options are
											confirmed in the quotation.
										</figcaption>
									</figure>
								</div>
							</div>
						)}
					</Section>

					<Section
						number={5}
						title="Quantities"
						id="studio-quantities"
						aside={<span className="text-xs text-ink-muted">Optional here; required in the quote</span>}
					>
						{wholesale ? (
							<SizeMatrix
								sizes={SIZE_GROUPS.jacket}
								value={sizes}
								onChange={setSizes}
								rules={wholesale.rules}
								testId="studio-sizes"
								caption="Size run for this design"
							/>
						) : (
							<Skeleton className="h-40 w-full" />
						)}
					</Section>

					<section
						aria-labelledby="studio-summary-title"
						className="border border-ink bg-bg p-6 md:p-8"
						data-testid="studio-summary"
					>
						<div className="flex items-start justify-between gap-4">
							<h2 id="studio-summary-title" className="font-display text-2xl">
								Your design
							</h2>
							<Badge tone="neutral">Demo pricing</Badge>
						</div>
						<dl className="mt-5 divide-y divide-line text-sm">
							{rows.map((r) => (
								<div key={r.key} className="flex justify-between gap-6 py-2">
									<dt className="text-ink-muted">{r.label}</dt>
									<dd className="text-right text-ink" data-testid={`studio-summary-${r.key}`}>
										{r.value}
									</dd>
								</div>
							))}
						</dl>
						{price && volume && (
							<div className="mt-6 grid gap-4 border-t border-line pt-6 sm:grid-cols-2" aria-live="polite">
								<div>
									<p className="text-xs uppercase tracking-[0.12em] text-ink-muted">Illustrative unit price</p>
									<p className="mt-1 font-display text-3xl tabular-nums" data-testid="studio-unit-price">
										{formatMoney(price.unit)}
									</p>
								</div>
								<div>
									<p className="text-xs uppercase tracking-[0.12em] text-ink-muted">
										At {pieces || EXAMPLE_QUANTITY} pieces
										{volume.discountPct ? `, ${volume.discountPct}% demo volume tier` : ""}
									</p>
									<p className="mt-1 font-display text-3xl tabular-nums" data-testid="studio-volume-price">
										{formatMoney(volume.perPiece)}
										<span className="ml-2 font-sans text-xs text-ink-muted">each</span>
									</p>
								</div>
								<p className="text-xs text-ink-muted sm:col-span-2">
									Demonstration values for discussion, not a quotation. A real price follows in the quotation,
									once cloth, quantities and dates are confirmed.
								</p>
							</div>
						)}
						<div className="mt-6 flex flex-col gap-3">
							<Button onClick={sendToQuote} variant="primary" size="lg" fullWidth data-testid="studio-add-to-quote">
								{editingLine ? "Update this line in the quote request" : "Add to a wholesale quote request"}
							</Button>
							<div className="grid grid-cols-2 gap-3">
								<Button variant="outline" onClick={copyLink} data-testid="studio-copy-link">
									{copied ? (
										<Check className="size-4" aria-hidden="true" />
									) : (
										<Link2 className="size-4" aria-hidden="true" />
									)}
									{copied ? "Copied" : "Copy link"}
								</Button>
								<Modal
									title="Reset the studio?"
									description="Cloth, cut, details, label and quantities return to the house default. Saved designs are kept."
									open={resetOpen}
									onOpenChange={setResetOpen}
									trigger={
										<Button variant="ghost" data-testid="studio-reset">
											<RotateCcw className="size-4" aria-hidden="true" /> Reset
										</Button>
									}
									data-testid="studio-reset-dialog"
								>
									<div className="mt-6 flex justify-end gap-3">
										<Button variant="ghost" onClick={() => setResetOpen(false)}>
											Keep my design
										</Button>
										<Button onClick={reset} data-testid="studio-reset-confirm">
											Reset to default
										</Button>
									</div>
								</Modal>
							</div>
						</div>

						<form onSubmit={saveDesign} className="mt-8 border-t border-line pt-6">
							<div className="flex items-end gap-3">
								<Input
									label="Save this design"
									placeholder="e.g. Spring navy, peak lapel"
									value={designName}
									onChange={(e) => setDesignName(e.target.value.slice(0, 60))}
									className="flex-1"
									data-testid="studio-design-name"
								/>
								<Button type="submit" variant="outline" className="h-12" data-testid="studio-save">
									<Save className="size-4" aria-hidden="true" /> Save
								</Button>
							</div>
							<p className="mt-2 text-xs text-ink-muted">Saved in this browser only.</p>
						</form>
						{savedDesigns.length > 0 && (
							<ul className="mt-5 divide-y divide-line border-y border-line" data-testid="studio-saved-list">
								{savedDesigns.map((d) => (
									<li key={d.id} className="flex items-center justify-between gap-3 py-3">
										<button
											type="button"
											onClick={() => {
												setConfig(d.config);
												setPrivateLabel(d.privateLabel);
												toast({ title: `Loaded “${d.name}”` });
											}}
											className="min-w-0 flex-1 text-left"
											data-testid="studio-saved-load"
										>
											<span className="block truncate text-sm font-medium">{d.name}</span>
											<span className="block truncate text-xs text-ink-muted">{styleText(d.config)}</span>
										</button>
										<button
											type="button"
											aria-label={`Delete ${d.name}`}
											onClick={() => setSaved(savedDesigns.filter((x) => x.id !== d.id))}
											className="grid size-9 shrink-0 place-items-center text-ink-muted hover:text-danger"
											data-testid="studio-saved-delete"
										>
											<Trash2 className="size-4" aria-hidden="true" />
										</button>
									</li>
								))}
							</ul>
						)}
					</section>
				</div>
			</div>

			<div
				className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-4 border-t border-line bg-bg/95 px-4 py-3 backdrop-blur lg:hidden"
				data-bottom-bar="mobile"
			>
				<div>
					<p className="text-[11px] uppercase tracking-[0.12em] text-ink-muted">Illustrative unit</p>
					<p className="font-display text-xl tabular-nums">{price ? formatMoney(price.unit) : "…"}</p>
				</div>
				<Button onClick={sendToQuote} size="sm" data-testid="studio-add-to-quote-mobile">
					Add to quote
				</Button>
			</div>
		</>
	);
}
