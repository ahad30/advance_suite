import { ArrowRight, PlayCircle } from "lucide-react";
import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import Badge from "@/components/Badge/Badge";
import Button from "@/components/Button/Button";
import Modal from "@/components/Modal/Modal";
import Reveal from "@/components/Reveal/Reveal";
import SuitIllustration from "@/features/Studio/SuitIllustration";
import { hasContent, selectDraft, startNewDraft } from "@/features/Wholesale/quoteSlice";
import { QUOTE_STEPS } from "@/features/Wholesale/quoteSteps";
import { LIVE_MODULES, NEXT_PHASE, SCENARIO_STEPS, scenarioDraft } from "@/content/demo";

const REVIEW_STEP = QUOTE_STEPS.findIndex((s) => s.key === "review");
const HERO_DESIGN = {
	fabric: "midnight-barathea",
	lapel: "peak",
	breasted: "double",
	buttons: 6,
	material: "brass",
	lining: "paisley-burgundy",
	fit: "modern",
	pockets: "jetted",
	view: "front",
	monogram: "",
};
const HERO_FABRIC = { name: "Midnight Barathea", colorHex: "#151B2E", weave: "Barathea" };

/** /demo: the presentation page for the prototype, with a guided wholesale scenario that creates a real local request. */
export default function Demo() {
	const dispatch = useDispatch();
	const navigate = useNavigate();
	const draft = useSelector(selectDraft);
	const [confirmOpen, setConfirmOpen] = useState(false);
	const wouldReplace = hasContent(draft) && !draft.isDemo;

	const load = () => {
		dispatch(startNewDraft(scenarioDraft(REVIEW_STEP)));
		setConfirmOpen(false);
		navigate("/quote");
	};

	return (
		<>
			<Helmet>
				<title>Advance Suite — A Smarter Digital Future for Wholesale Fashion</title>
				<meta
					name="description"
					content="A SaihanLabs demonstration prototype of a wholesale-first platform for a menswear manufacturer."
				/>
			</Helmet>

			<section className="relative overflow-hidden bg-night text-[#F3EEE4]">
				<div className="container-page grid items-center gap-10 py-16 md:grid-cols-[1.2fr_1fr] md:py-24">
					<div>
						<p className="eyebrow text-brass">Presented by SaihanLabs</p>
						<h1 className="mt-5 font-display text-display-md font-medium text-balance" data-testid="demo-title">
							Advance Suite — A Smarter Digital Future for Wholesale Fashion
						</h1>
						<p className="mt-6 max-w-xl text-lg text-[#F3EEE4]/75">
							A working prototype of how a menswear manufacturer could take wholesale orders online: design, cloth,
							private label and the order itself, in one place.
						</p>
						<div className="mt-9 flex flex-wrap gap-3">
							<Button
								variant="light"
								size="lg"
								onClick={() => (wouldReplace ? setConfirmOpen(true) : load())}
								data-testid="demo-load-scenario"
							>
								<PlayCircle className="size-5 text-brass" aria-hidden="true" /> Run the guided scenario
							</Button>
							<Button to="/suit-studio" variant="inverse" size="lg">
								Open the Suit Studio
							</Button>
						</div>
						<p className="mt-6 max-w-xl text-xs text-[#F3EEE4]/55">
							An independent demonstration by SaihanLabs. Every product, price, company and order in it is
							fictional, and it is not the website of any real manufacturer.
						</p>
					</div>
					<div className="mx-auto w-full max-w-sm" aria-hidden="true">
						<div className="aspect-[600/820] bg-[radial-gradient(ellipse_at_50%_35%,#3A3A40_0%,#1C1C20_75%)]">
							<SuitIllustration
								config={HERO_DESIGN}
								fabric={HERO_FABRIC}
								privateLabel={{ enabled: false }}
								className="h-full w-full"
							/>
						</div>
					</div>
				</div>
			</section>

			<section aria-labelledby="demo-live" className="container-page section-y">
				<p className="eyebrow">Working today</p>
				<h2 id="demo-live" className="mt-3 font-display text-display-sm">
					Five modules, all live in this prototype
				</h2>
				<ul
					className="mt-10 grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-3"
					data-testid="demo-live-modules"
				>
					{LIVE_MODULES.map((m, i) => (
						<li key={m.key} className="bg-bg">
							<Reveal delay={i * 0.05} className="h-full">
								<Link
									to={m.to}
									className="group flex h-full flex-col p-7 transition-colors hover:bg-surface"
									data-testid={`demo-module-${m.key}`}
								>
									<span className="text-xs tabular-nums tracking-[0.18em] text-brass">
										{String(i + 1).padStart(2, "0")}
									</span>
									<span className="mt-4 font-display text-2xl">{m.title}</span>
									<span className="mt-3 flex-1 text-sm text-ink-muted">{m.text}</span>
									<span className="mt-6 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em]">
										Open{" "}
										<ArrowRight
											className="size-4 transition-transform group-hover:translate-x-1"
											aria-hidden="true"
										/>
									</span>
								</Link>
							</Reveal>
						</li>
					))}
				</ul>
			</section>

			<section aria-labelledby="demo-scenario" className="border-y border-line bg-surface">
				<div className="container-page section-y grid gap-12 lg:grid-cols-[1fr_1.1fr]">
					<div>
						<p className="eyebrow">Guided scenario</p>
						<h2 id="demo-scenario" className="mt-3 font-display text-display-sm text-balance">
							A New York retailer orders 100 private-label suits
						</h2>
						<p className="mt-5 text-ink-muted">
							One click fills the order builder with a fictional buyer, a Studio design, their label and a valid
							size run. Change anything, then send it: a new request is stored in the local database each time,
							marked as demonstration data.
						</p>
						<Button
							className="mt-8"
							size="lg"
							onClick={() => (wouldReplace ? setConfirmOpen(true) : load())}
							data-testid="demo-load-scenario-2"
						>
							Load the scenario
						</Button>
					</div>
					<ol className="space-y-5" data-testid="demo-scenario-steps">
						{SCENARIO_STEPS.map((s, i) => (
							<li key={s} className="flex gap-5 border-b border-line pb-5 last:border-b-0">
								<span className="grid size-9 shrink-0 place-items-center border border-ink font-display text-lg">
									{i + 1}
								</span>
								<p className="pt-1.5">{s}</p>
							</li>
						))}
					</ol>
				</div>
			</section>

			<section aria-labelledby="demo-next" className="container-page section-y">
				<div className="flex flex-wrap items-end justify-between gap-4">
					<div>
						<p className="eyebrow">Roadmap</p>
						<h2 id="demo-next" className="mt-3 font-display text-display-sm">
							Next phase
						</h2>
					</div>
					<Badge tone="neutral">Not built yet</Badge>
				</div>
				<ul className="mt-10 grid gap-6 md:grid-cols-3" data-testid="demo-next-phase">
					{NEXT_PHASE.map((m) => (
						<li key={m.key} className="border border-dashed border-line p-7">
							<p className="font-display text-2xl">{m.title}</p>
							<p className="mt-3 text-sm text-ink-muted">{m.text}</p>
						</li>
					))}
				</ul>
				<p className="mt-6 text-xs text-ink-muted">
					Requests sent today are stored with their own status and event history, kept apart from the quotation, order
					and production records these modules will add.
				</p>
			</section>

			<Modal
				title="Replace the request in progress?"
				description="The order builder already holds a request of yours. Loading the scenario replaces it in this browser."
				open={confirmOpen}
				onOpenChange={setConfirmOpen}
				data-testid="demo-replace-dialog"
			>
				<div className="mt-6 flex justify-end gap-3">
					<Button variant="ghost" onClick={() => setConfirmOpen(false)}>
						Keep my request
					</Button>
					<Button onClick={load} data-testid="demo-replace-confirm">
						Load the scenario
					</Button>
				</div>
			</Modal>
		</>
	);
}
