import { ArrowRight } from "lucide-react";
import { useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import Button from "@/components/Button/Button";
import MaskReveal from "@/components/MaskReveal/MaskReveal";
import { SCENE_CLOTHS } from "@/content/heroSlides";
import SuitIllustration from "@/features/Studio/SuitIllustration";
import { addLine } from "@/features/Wholesale/quoteSlice";
import useNearViewport from "@/Hooks/useNearViewport";
import useToast from "@/Hooks/useToast";
import {
	applyChoice,
	BREASTED,
	DEFAULT_CONFIG,
	DEFAULT_FABRIC,
	LAPELS,
	LININGS,
	studioQuoteLine,
	summaryRows,
	toStudioParams,
} from "@/utils/studioConfig";
import useShowroomFabrics from "./hero/useShowroomFabrics";
import ShowroomPicker from "./hero/ShowroomPicker";
import ChoiceRow from "./parts/ChoiceRow";

const ATELIER_LININGS = LININGS.filter((l) => ["navy", "charcoal", "burgundy", "gold", "paisley-navy"].includes(l.key));
const VIEWS = [
	{ key: "front", label: "Front" },
	{ key: "inside", label: "Inside" },
];
const SHOWN_ROWS = new Set(["fabric", "lapel", "breasted", "lining", "fit"]);

/**
 * A compact Suit Studio on the home page: cloth, lapel, front and lining, drawn live, then on to the full Studio or
 * straight into a wholesale request. The cloth is shared with the hero's showroom slide.
 * @param {{ cloth?: string, onCloth: (slug: string) => void }} props
 */
export default function SuitAtelier({ cloth, onCloth }) {
	const dispatch = useDispatch();
	const navigate = useNavigate();
	const toast = useToast();
	const [ref, near] = useNearViewport();
	const showroom = useShowroomFabrics(near);
	const [style, setStyle] = useState({ lapel: DEFAULT_CONFIG.lapel, breasted: "single", lining: "navy", view: "front" });

	const fabric = showroom.fabrics.find((f) => f.slug === cloth) ?? showroom.fabrics[0];
	const config = applyChoice(DEFAULT_CONFIG, {
		fabric: fabric?.slug ?? DEFAULT_FABRIC,
		lapel: style.lapel,
		breasted: style.breasted,
		lining: style.lining,
		view: style.view,
	});
	const rows = summaryRows(config, fabric).filter((r) => SHOWN_ROWS.has(r.key));

	const choose = (name, value) =>
		setStyle((s) => ({ ...s, [name]: value, view: name === "lining" ? "inside" : name === "view" ? value : "front" }));

	const addToQuote = () => {
		dispatch(addLine(studioQuoteLine({ ...config, view: "front" }, fabric, {})));
		toast({ title: "Design added to your quote request", tone: "success" });
		navigate("/quote?step=sizes");
	};

	return (
		<section
			ref={ref}
			aria-labelledby="home-atelier"
			className="relative isolate overflow-hidden bg-[#131417] text-[#F3EEE4] section-y"
			data-testid="home-atelier"
		>
			<div className="container-page grid gap-10 lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:gap-x-10 lg:gap-y-0">
				<div className="lg:col-span-5 lg:col-start-8 lg:row-start-1">
					<p className="text-2xs uppercase tracking-[0.2em] text-[#CDB98F]">The digital suit atelier</p>
					<h2 id="home-atelier" className="mt-4 font-display text-display-sm font-medium text-balance">
						<MaskReveal>Shape a suit in four choices.</MaskReveal>
					</h2>
					<p className="mt-4 max-w-md text-base text-[#F3EEE4]/70">
						Cloth, lapel, front and lining, drawn as you choose. Every other detail waits for you in the full Studio.
					</p>
				</div>

				<div className="relative lg:col-span-6 lg:row-span-2 lg:row-start-1 lg:self-center">
					<div
						className="relative mx-auto aspect-[5/6] max-w-[20rem] overflow-hidden sm:max-w-md bg-[radial-gradient(ellipse_at_50%_38%,#3A372F_0%,#1B1B1D_62%,#131417_100%)] lg:max-w-none"
						data-testid="home-atelier-stage"
						data-fabric={config.fabric}
						data-lapel={config.lapel}
						data-lining={config.lining}
					>
						<span
							aria-hidden="true"
							className="absolute bottom-[7%] left-1/2 h-[5%] w-[62%] -translate-x-1/2 rounded-[50%] bg-[#0B0B0C]/70 blur-[2px]"
						/>
						<SuitIllustration
							key={`${config.fabric}-${config.view}`}
							config={config}
							fabric={fabric ?? SCENE_CLOTHS.navy}
							className="absolute bottom-[9%] left-1/2 h-[84%] -translate-x-1/2 motion-safe:animate-[hero-cloth-in_500ms_ease-out]"
						/>
						<p className="absolute bottom-3 right-4 text-[10px] uppercase tracking-[0.18em] text-[#F3EEE4]/50">
							Illustration
						</p>
					</div>
				</div>

				<div className="lg:col-span-5 lg:col-start-8 lg:row-start-2">
					<div className="flex flex-col gap-7 lg:mt-10">
						<ShowroomPicker
							area="atelier"
							tone="dark"
							fabrics={showroom.fabrics}
							selected={fabric?.slug}
							onSelect={(slug) => {
								onCloth(slug);
								setStyle((s) => ({ ...s, view: "front" }));
							}}
							loading={showroom.loading}
							error={showroom.error}
							onRetry={showroom.retry}
						/>
						<ChoiceRow
							legend="Lapel"
							options={LAPELS}
							value={style.lapel}
							onChange={(v) => choose("lapel", v)}
							tone="dark"
							testId="atelier-lapel"
						/>
						<ChoiceRow
							legend="Front"
							options={BREASTED}
							value={style.breasted}
							onChange={(v) => choose("breasted", v)}
							tone="dark"
							testId="atelier-front"
						/>
						<ChoiceRow
							legend="Lining"
							options={ATELIER_LININGS}
							value={style.lining}
							onChange={(v) => choose("lining", v)}
							tone="dark"
							testId="atelier-lining"
						/>
						<ChoiceRow
							legend="View"
							options={VIEWS}
							value={style.view}
							onChange={(v) => choose("view", v)}
							tone="dark"
							testId="atelier-view"
						/>
					</div>

					<dl
						className="mt-10 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 border-t border-white/10 pt-6 text-sm"
						data-testid="home-atelier-summary"
					>
						{rows.map((r) => (
							<div key={r.key} className="contents">
								<dt className="text-[#F3EEE4]/55">{r.label}</dt>
								<dd>{r.value}</dd>
							</div>
						))}
					</dl>

					<div className="mt-10 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
						<Button
							to={`/suit-studio?${toStudioParams({ ...config, view: "front" }).toString()}`}
							variant="light"
							size="lg"
							className="max-sm:px-4"
							data-testid="atelier-studio"
						>
							Continue in the Studio
							<ArrowRight aria-hidden="true" className="size-4" />
						</Button>
						<Button
							variant="inverse"
							size="lg"
							className="max-sm:px-4"
							onClick={addToQuote}
							data-testid="atelier-quote"
						>
							Add to a wholesale inquiry
						</Button>
					</div>
				</div>
			</div>
		</section>
	);
}
