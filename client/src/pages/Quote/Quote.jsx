import { AlertTriangle, ArrowLeft, ArrowRight, Cloud, CloudOff } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Helmet } from "react-helmet-async";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import Button from "@/components/Button/Button";
import Modal from "@/components/Modal/Modal";
import Skeleton from "@/components/Skeleton/Skeleton";
import { useGetCategoriesQuery, useGetFabricsQuery } from "@/features/Catalog/catalogApi";
import { useGetProductQuery } from "@/features/Products/productsApi";
import { FabricStep, GarmentsStep, SizesStep } from "@/features/Wholesale/LineSteps";
import { CompanyStep, FilesStep, LabelStep, SampleChooser } from "@/features/Wholesale/OtherSteps";
import { QuoteReceipt, ReviewStep } from "@/features/Wholesale/QuoteReview";
import {
	draftPieces,
	draftProblems,
	readUtm,
	stepForField,
	stepFromParam,
	stepsFor,
	toInquiryBody,
} from "@/features/Wholesale/quoteSteps";
import {
	addLine,
	hasContent,
	selectDraft,
	selectReceipt,
	setOption,
	setRequestType,
	setStep,
	startNewDraft,
	submitted,
	toggleSample,
} from "@/features/Wholesale/quoteSlice";
import useDraftSync from "@/features/Wholesale/useDraftSync";
import {
	useDiscardQuoteDraftMutation,
	useGetWholesaleRulesQuery,
	useSubmitInquiryMutation,
} from "@/features/Wholesale/wholesaleApi";
import { suitabilityOf } from "@/utils/fabricFacets";
import { cn } from "@/utils/helpers";
import { checkCompany, tierFor } from "@/utils/quoteRules";

const LIBRARY_PARAMS = { limit: 48 };
const SAVE_TEXT = { idle: "", saving: "Saving…", saved: "Draft saved", offline: "Saved on this device only" };

/** The wholesale quote builder: garments, cloth, sizes, label, files and company, sent as one request. */
export default function Quote() {
	const dispatch = useDispatch();
	const draft = useSelector(selectDraft);
	const receipt = useSelector(selectReceipt);
	const [params, setParams] = useSearchParams();
	const { data: wholesale, isError: rulesError, refetch } = useGetWholesaleRulesQuery();
	const { data: fabricPage } = useGetFabricsQuery(LIBRARY_PARAMS);
	const { data: categories = [] } = useGetCategoriesQuery();
	const productSlug = params.get("product");
	const { data: product } = useGetProductQuery(productSlug, { skip: !productSlug });
	const [submit, { isLoading: sending }] = useSubmitInquiryMutation();
	const [discardDraft] = useDiscardQuoteDraftMutation();
	const saveStatus = useDraftSync(draft);
	const [showErrors, setShowErrors] = useState(false);
	const [serverErrors, setServerErrors] = useState(/** @type {Record<string, string>} */ ({}));
	const [sendError, setSendError] = useState("");
	const [clearOpen, setClearOpen] = useState(false);
	const headingRef = useRef(/** @type {HTMLHeadingElement | null} */ (null));
	const handled = useRef(new Set());

	const fabrics = useMemo(() => fabricPage?.rows ?? [], [fabricPage]);
	const steps = stepsFor(draft.requestType);
	const step = Math.min(Math.max(draft.step, 0), steps.length - 1);
	const current = steps[step];
	const problems = wholesale ? draftProblems(draft, wholesale.rules) : {};
	const pieces = draftPieces(draft);
	const tier = wholesale ? tierFor(pieces, wholesale.bulkTiers) : null;
	const companyErrors = { ...(showErrors ? checkCompany(draft.company) : {}), ...serverErrors };
	if (showErrors && problems.company?.includes("Choose a date in the future"))
		companyErrors.deadline ??= "Choose a date in the future";

	const consume = (...keys) => {
		const next = new URLSearchParams(params);
		keys.forEach((k) => next.delete(k));
		setParams(next, { replace: true });
	};

	useEffect(() => {
		const type = params.get("type");
		const sample = params.get("sample");
		const stepParam = params.get("step");
		const utm = readUtm(params);
		if (!type && !sample && !stepParam && !Object.keys(utm).length) return;
		const key = params.toString();
		if (!handled.current.has(key)) {
			handled.current.add(key);
			if (type === "samples" || type === "quote") dispatch(setRequestType(type));
			if (sample && /^[a-z0-9-]{1,80}$/.test(sample) && !draft.samples.includes(sample)) dispatch(toggleSample(sample));
			const index = stepFromParam(stepParam, type === "samples" || type === "quote" ? type : draft.requestType);
			if (index !== null) dispatch(setStep(index));
			if (Object.keys(utm).length) dispatch(setOption({ name: "utm", value: utm }));
		}
		consume("type", "sample", "step", "utm_source", "utm_medium", "utm_campaign");
		// eslint-disable-next-line react-hooks/exhaustive-deps -- runs once per incoming link
	}, [params]);

	useEffect(() => {
		if (!product || handled.current.has(`product:${product.slug}`)) return;
		handled.current.add(`product:${product.slug}`);
		if (!draft.lines.some((l) => l.productSlug === product.slug)) {
			dispatch(
				addLine({
					categorySlug: product.category.slug,
					productSlug: product.slug,
					productName: product.title,
					sizes: {},
					source: "product",
				}),
			);
		}
		consume("product");
		// eslint-disable-next-line react-hooks/exhaustive-deps -- runs once per linked product
	}, [product]);

	const fabricSlug = params.get("fabric");
	useEffect(() => {
		if (!fabricSlug || !fabrics.length || handled.current.has(`fabric:${fabricSlug}`)) return;
		handled.current.add(`fabric:${fabricSlug}`);
		const fabric = fabrics.find((f) => f.slug === fabricSlug);
		if (fabric) {
			const category = suitabilityOf(fabric).categories[0]?.slug ?? "suits";
			dispatch(
				addLine({
					categorySlug: category,
					fabricSlug: fabric.slug,
					fabricName: fabric.name,
					swatchImage: fabric.swatchImage ?? undefined,
					sizes: {},
					source: "fabric",
				}),
			);
		}
		consume("fabric");
		// eslint-disable-next-line react-hooks/exhaustive-deps -- runs once per linked cloth
	}, [fabricSlug, fabrics]);

	const goTo = (index) => {
		dispatch(setStep(index));
		setShowErrors(false);
		requestAnimationFrame(() => {
			headingRef.current?.focus({ preventScroll: true });
			headingRef.current?.scrollIntoView({ block: "start", behavior: "smooth" });
		});
	};

	const next = () => {
		if (!wholesale) return;
		const blocking =
			current.key === "company"
				? Object.keys(checkCompany(draft.company)).length > 0
				: (problems[current.key]?.length ?? 0) > 0;
		if (blocking && current.key !== "sizes") {
			setShowErrors(true);
			return;
		}
		goTo(step + 1);
	};

	const send = async () => {
		const firstProblem = steps.findIndex((s) => problems[s.key]?.length);
		if (firstProblem !== -1) {
			setShowErrors(true);
			if (firstProblem !== step) goTo(firstProblem);
			setShowErrors(true);
			return;
		}
		setSendError("");
		setServerErrors({});
		try {
			const result = await submit(toInquiryBody(draft, window.location.pathname)).unwrap();
			dispatch(submitted(result));
			window.scrollTo({ top: 0, behavior: "smooth" });
		} catch (err) {
			const errors = err?.data?.errors;
			if (err?.status === 422 && errors) {
				const flat = Object.fromEntries(Object.entries(errors).map(([k, v]) => [k, Array.isArray(v) ? v[0] : String(v)]));
				setServerErrors(flat);
				const target = steps.findIndex((s) => s.key === stepForField(Object.keys(flat)[0], draft.requestType));
				setSendError(Object.values(flat)[0] ?? "Check the highlighted details.");
				if (target !== -1 && target !== step) goTo(target);
				setShowErrors(true);
			} else {
				setSendError(err?.data?.message ?? "The request could not be sent. It is kept here; try again in a moment.");
			}
		}
	};

	const title = draft.requestType === "samples" ? "Request cloth samples" : "Build your wholesale quote";

	if (receipt) {
		return (
			<>
				<Helmet>
					<title>Request received | Advance Suite</title>
				</Helmet>
				<div className="container-page section-y">
					<QuoteReceipt receipt={receipt} />
				</div>
			</>
		);
	}

	const stepErrors = showErrors ? (problems[current.key] ?? []) : [];

	const body = !wholesale ? null : (
		<>
			{current.key === "garments" && (
				<GarmentsStep lines={draft.lines} categories={categories} fabrics={fabrics} rules={wholesale.rules} />
			)}
			{current.key === "fabric" && (
				<FabricStep lines={draft.lines} categories={categories} fabrics={fabrics} rules={wholesale.rules} />
			)}
			{current.key === "sizes" && (
				<SizesStep lines={draft.lines} categories={categories} fabrics={fabrics} rules={wholesale.rules} />
			)}
			{current.key === "label" && <LabelStep draft={draft} />}
			{current.key === "files" && <FilesStep draft={draft} fabrics={fabrics} rules={wholesale.rules} />}
			{current.key === "samples" && (
				<div className="space-y-4">
					<p className="text-sm text-ink-muted">
						Choose up to {wholesale.rules.maxSampleFabrics} cloths. No garment order or minimum quantity is needed for
						samples.
					</p>
					<SampleChooser
						fabrics={fabrics}
						selected={draft.samples}
						max={wholesale.rules.maxSampleFabrics}
						testId="quote-sample"
					/>
				</div>
			)}
			{current.key === "company" && <CompanyStep draft={draft} errors={companyErrors} rules={wholesale.rules} />}
			{current.key === "review" && (
				<ReviewStep
					draft={draft}
					steps={steps}
					problems={problems}
					fabrics={fabrics}
					categories={categories}
					wholesale={wholesale}
				/>
			)}
		</>
	);

	const navButtons = (mobile) => (
		<div className={cn("flex items-center gap-3", mobile ? "w-full" : "justify-between")}>
			<Button
				variant="ghost"
				onClick={() => goTo(step - 1)}
				disabled={step === 0}
				className={mobile ? "px-3" : undefined}
				data-testid={mobile ? "quote-back-mobile" : "quote-back"}
			>
				<ArrowLeft className="size-4" aria-hidden="true" /> <span className={mobile ? "sr-only" : undefined}>Back</span>
			</Button>
			{current.key === "review" ? (
				<Button
					onClick={send}
					loading={sending}
					disabled={sending}
					className={mobile ? "flex-1" : undefined}
					data-testid={mobile ? "quote-submit-mobile" : "quote-submit"}
				>
					{sending ? "Sending…" : "Send the request"}
				</Button>
			) : (
				<Button
					onClick={next}
					disabled={!wholesale}
					className={mobile ? "flex-1" : undefined}
					data-testid={mobile ? "quote-next-mobile" : "quote-next"}
				>
					Continue to {steps[step + 1]?.short.toLowerCase()} <ArrowRight className="size-4" aria-hidden="true" />
				</Button>
			)}
		</div>
	);

	return (
		<>
			<Helmet>
				<title>{`${title} | Advance Suite`}</title>
				<meta
					name="description"
					content="Build a wholesale quote request by garment, cloth, size and quantity, or ask for cloth samples."
				/>
			</Helmet>

			<header className="border-b border-line bg-surface">
				<div className="container-page py-8 md:py-12">
					<div className="flex flex-wrap items-end justify-between gap-6">
						<div>
							<p className="eyebrow">Wholesale</p>
							<h1 className="mt-3 font-display text-display-sm font-medium">{title}</h1>
						</div>
						<div className="flex border border-ink/20 p-1" role="group" aria-label="Request type">
							{[
								["quote", "Garment quote"],
								["samples", "Samples only"],
							].map(([key, label]) => (
								<button
									key={key}
									type="button"
									aria-pressed={draft.requestType === key}
									onClick={() => {
										dispatch(setRequestType(key));
										setShowErrors(false);
									}}
									className={cn(
										"h-10 px-4 text-xs font-medium uppercase tracking-[0.12em] transition-colors",
										draft.requestType === key ? "bg-ink text-bg" : "hover:bg-surface-2",
									)}
									data-testid={`quote-type-${key}`}
								>
									{label}
								</button>
							))}
						</div>
					</div>

					<nav aria-label="Quote steps" className="mt-8">
						<p className="mb-3 flex items-center justify-between text-xs text-ink-muted md:hidden">
							<span>
								Step {step + 1} of {steps.length}
							</span>
							<span>{current.label}</span>
						</p>
						<div className="h-1 bg-line md:hidden" aria-hidden="true">
							<div
								className="h-full bg-ink transition-[width] duration-300"
								style={{ width: `${((step + 1) / steps.length) * 100}%` }}
							/>
						</div>
						<ol className="hidden gap-2 md:flex" data-testid="quote-progress">
							{steps.map((s, i) => (
								<li key={s.key} className="flex-1">
									<button
										type="button"
										onClick={() => goTo(i)}
										aria-current={i === step ? "step" : undefined}
										className={cn(
											"group flex w-full flex-col gap-2 border-t-2 pt-3 text-left text-xs transition-colors",
											i === step
												? "border-ink text-ink"
												: i < step
													? "border-ink/50 text-ink-muted hover:text-ink"
													: "border-line text-ink-muted hover:text-ink",
										)}
										data-testid={`quote-progress-${s.key}`}
									>
										<span className="tabular-nums tracking-[0.14em]">{String(i + 1).padStart(2, "0")}</span>
										<span className="font-medium">{s.label}</span>
										{problems[s.key]?.length && i < step ? (
											<span className="text-danger">Needs attention</span>
										) : null}
									</button>
								</li>
							))}
						</ol>
					</nav>
				</div>
			</header>

			<div className="container-page grid grid-cols-[minmax(0,1fr)] gap-10 pb-32 pt-10 lg:grid-cols-[minmax(0,1fr)_320px] lg:pb-20">
				<div>
					<div className="mb-6 flex items-baseline justify-between gap-4">
						<h2
							ref={headingRef}
							tabIndex={-1}
							className="scroll-mt-28 font-display text-3xl outline-none"
							data-testid="quote-step-title"
						>
							{current.label}
						</h2>
						{saveStatus !== "idle" && (
							<p
								className="flex items-center gap-1.5 text-xs text-ink-muted"
								aria-live="polite"
								data-testid="quote-save-status"
							>
								{saveStatus === "offline" ? (
									<CloudOff className="size-3.5" aria-hidden="true" />
								) : (
									<Cloud className="size-3.5" aria-hidden="true" />
								)}
								{SAVE_TEXT[saveStatus]}
							</p>
						)}
					</div>

					{(stepErrors.length > 0 || sendError) && (
						<div role="alert" className="mb-6 border border-danger/60 bg-bg p-4 text-sm" data-testid="quote-errors">
							<p className="flex items-center gap-2 font-medium text-danger">
								<AlertTriangle className="size-4" aria-hidden="true" />
								{sendError ? "The request was not sent" : "A few things to fix first"}
							</p>
							<ul className="mt-2 list-disc space-y-1 pl-6 text-ink">
								{sendError && <li>{sendError}</li>}
								{stepErrors.map((p) => (
									<li key={p}>{p}</li>
								))}
							</ul>
						</div>
					)}

					{rulesError ? (
						<div className="border border-line p-6 text-sm">
							<p>The quote builder could not reach the server. Your request is kept in this browser.</p>
							<Button variant="outline" className="mt-4" onClick={refetch}>
								Try again
							</Button>
						</div>
					) : wholesale ? (
						body
					) : (
						<Skeleton className="h-96 w-full" />
					)}

					<div className="mt-10 hidden border-t border-line pt-6 lg:block">{navButtons(false)}</div>
				</div>

				<aside className="lg:sticky lg:top-24 lg:self-start" aria-label="Request summary">
					<div className="border border-line bg-surface p-6" data-testid="quote-summary">
						<h2 className="eyebrow">Your request</h2>
						<dl className="mt-5 space-y-3 text-sm">
							{draft.requestType === "quote" && (
								<>
									<div className="flex justify-between">
										<dt className="text-ink-muted">Garment lines</dt>
										<dd className="tabular-nums">{draft.lines.length}</dd>
									</div>
									<div className="flex justify-between">
										<dt className="text-ink-muted">Pieces</dt>
										<dd className="tabular-nums" data-testid="quote-summary-pieces">
											{pieces}
										</dd>
									</div>
								</>
							)}
							<div className="flex justify-between">
								<dt className="text-ink-muted">Cloth samples</dt>
								<dd className="tabular-nums">{draft.samples.length}</dd>
							</div>
							{draft.requestType === "quote" && (
								<div className="flex justify-between">
									<dt className="text-ink-muted">Files</dt>
									<dd className="tabular-nums">{draft.attachments.length}</dd>
								</div>
							)}
						</dl>
						{tier && draft.requestType === "quote" && (
							<p className="mt-5 border-t border-line pt-4 text-xs text-ink-muted">
								Reaches the {tier.discountPct}% demonstration volume tier.
							</p>
						)}
						{draft.isDemo && (
							<p className="mt-4 border-t border-line pt-4 text-xs text-brass">
								Guided demonstration: this request is marked as demo data.
							</p>
						)}
						{hasContent(draft) && (
							<Modal
								title="Clear this request?"
								description="Garments, sizes, samples and company details are removed from this browser. Uploaded files are deleted after a day."
								open={clearOpen}
								onOpenChange={setClearOpen}
								trigger={
									<button
										type="button"
										className="mt-6 text-xs uppercase tracking-[0.12em] text-ink-muted underline-offset-4 hover:text-ink hover:underline"
										data-testid="quote-clear"
									>
										Clear request
									</button>
								}
							>
								<div className="mt-6 flex justify-end gap-3">
									<Button variant="ghost" onClick={() => setClearOpen(false)}>
										Keep it
									</Button>
									<Button
										onClick={() => {
											dispatch(startNewDraft());
											discardDraft();
											setClearOpen(false);
											setShowErrors(false);
										}}
										data-testid="quote-clear-confirm"
									>
										Clear request
									</Button>
								</div>
							</Modal>
						)}
					</div>
					<p className="mt-4 text-xs text-ink-muted">
						Progress is saved in this browser and to a private draft for {wholesale?.rules.draftDays ?? 30} days.
						Minimums and prices shown are demonstration values.
					</p>
				</aside>
			</div>

			<div
				className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-bg/95 px-4 py-3 backdrop-blur lg:hidden"
				data-bottom-bar="mobile"
			>
				{navButtons(true)}
			</div>
		</>
	);
}
