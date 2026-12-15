import { useId } from "react";
import { SCENE_CLOTHS } from "@/content/heroSlides";
import ClothPattern from "@/features/Studio/ClothPattern";
import { weaveFromLabel } from "@/features/Studio/colour";
import DrawnSuit from "./DrawnSuit";

const LINE = "#CDB98F";
const CHALK = "#F3EEE4";

/** A cloth fill for the drawings, by scene-cloth key. */
function useCloth(keys) {
	const uid = useId().replace(/:/g, "");
	const defs = keys.map((key) => (
		<ClothPattern
			key={key}
			id={`${uid}-${key}`}
			weave={weaveFromLabel(SCENE_CLOTHS[key].weave)}
			base={SCENE_CLOTHS[key].colorHex}
		/>
	));
	return [defs, (key) => `url(#${uid}-${key})`];
}

function FabricSelection({ sheen }) {
	const [defs, fill] = useCloth(["navy", "glen", "herringbone", "charcoal"]);
	return (
		<>
			<defs>{defs}</defs>
			{["charcoal", "herringbone", "glen", "navy"].map((key, i) => (
				<g key={key} transform={`translate(${70 + i * 18} ${250 - i * 46})`}>
					<rect width="250" height="70" rx="35" fill={fill(key)} />
					<ellipse cx="250" cy="35" rx="14" ry="35" fill={fill(key)} />
					<ellipse cx="250" cy="35" rx="9" ry="26" fill="#000" opacity="0.35" />
					<rect width="250" height="70" rx="35" fill={sheen} />
				</g>
			))}
			<path d="M70 330 H340" stroke={LINE} strokeWidth="1" opacity="0.5" />
		</>
	);
}

function PatternDesign() {
	return (
		<g fill="none" stroke={CHALK} strokeWidth="1.6">
			<path d="M70 90 L170 70 L200 110 L210 330 L80 330 L60 200 Z" />
			<path d="M60 84 L176 62 L208 106 L218 338 L72 338 L52 200 Z" strokeDasharray="5 5" opacity="0.5" />
			<path d="M230 80 C270 60 320 70 340 100 L320 330 L240 330 Z" />
			<path d="M120 120 V300" stroke={LINE} strokeDasharray="2 6" />
			<path d="M115 130 L120 120 L125 130 M115 290 L120 300 L125 290" stroke={LINE} />
			<path d="M280 110 V300" stroke={LINE} strokeDasharray="2 6" />
			<path d="M80 200 h8 M206 200 h-8 M240 210 h8" stroke={LINE} strokeWidth="2" />
			<text x="90" y="360" fill={LINE} fontSize="13" letterSpacing="2" stroke="none">
				FRONT · CUT 2
			</text>
			<text x="244" y="360" fill={LINE} fontSize="13" letterSpacing="2" stroke="none">
				BACK · CUT 2
			</text>
		</g>
	);
}

function Cutting() {
	const [defs, fill] = useCloth(["windowpane"]);
	return (
		<>
			<defs>{defs}</defs>
			<rect x="40" y="70" width="320" height="270" fill={fill("windowpane")} />
			<path
				d="M80 110 L180 92 L206 130 L214 310 L92 310 L72 200 Z"
				fill="none"
				stroke={CHALK}
				strokeWidth="1.6"
				strokeDasharray="7 5"
			/>
			<g transform="translate(250 190) rotate(-28)" fill="none" stroke={LINE} strokeWidth="2.2">
				<circle cx="0" cy="0" r="18" />
				<circle cx="0" cy="48" r="18" />
				<path d="M14 10 L130 -30 M14 38 L130 -14" />
				<path d="M18 8 L120 -26 L130 -30 L124 -20 Z" fill={LINE} opacity="0.35" />
			</g>
		</>
	);
}

function Construction() {
	const [defs, fill] = useCloth(["navy"]);
	return (
		<>
			<defs>{defs}</defs>
			<path d="M110 60 L200 80 L290 60 L320 340 L80 340 Z" fill={fill("navy")} />
			<path d="M150 90 L200 200 L250 90" fill="none" stroke={CHALK} strokeWidth="1.4" opacity="0.6" />
			<path d="M200 200 V340" stroke={CHALK} strokeWidth="1.2" strokeDasharray="4 4" />
			<path d="M120 110 C140 200 130 280 100 330" fill="none" stroke={LINE} strokeWidth="1.6" strokeDasharray="6 5" />
			<path d="M280 110 C260 200 270 280 300 330" fill="none" stroke={LINE} strokeWidth="1.6" strokeDasharray="6 5" />
			<g transform="translate(300 150) rotate(35)">
				<path d="M0 0 L0 120" stroke={CHALK} strokeWidth="2" />
				<ellipse cx="0" cy="8" rx="2" ry="5" fill="none" stroke="#131417" strokeWidth="1.2" />
			</g>
			<path d="M300 150 C340 120 360 190 330 230 C310 260 340 300 370 290" fill="none" stroke={LINE} strokeWidth="1.2" />
		</>
	);
}

function Finishing({ sheen }) {
	const [defs, fill] = useCloth(["charcoal"]);
	return (
		<>
			<defs>{defs}</defs>
			<rect x="40" y="40" width="320" height="320" fill={fill("charcoal")} />
			<g transform="translate(150 200)">
				<path d="M-70 0 H40" stroke="#1A1A1C" strokeWidth="10" strokeLinecap="round" />
				<circle cx="48" cy="0" r="10" fill="none" stroke="#1A1A1C" strokeWidth="6" />
				{Array.from({ length: 26 }, (_, i) => (
					<path
						key={i}
						d={`M${-70 + i * 4.3} -8 V8`}
						stroke={LINE}
						strokeWidth="1.3"
						transform={i > 22 ? `rotate(${(i - 22) * 30} 48 0)` : undefined}
					/>
				))}
			</g>
			<g transform="translate(270 280)">
				<circle r="30" fill="#3B2A20" />
				<circle r="30" fill={sheen} />
				{[
					[-7, -7],
					[7, -7],
					[-7, 7],
					[7, 7],
				].map(([x, y]) => (
					<circle key={`${x}${y}`} cx={x} cy={y} r="3.2" fill="#1C130E" />
				))}
			</g>
		</>
	);
}

const SCENES = {
	fabric: FabricSelection,
	pattern: PatternDesign,
	cutting: Cutting,
	construction: Construction,
	finishing: Finishing,
};

/**
 * The drawn picture for one stage of the craft story: line work in brass and chalk on midnight, the last stage a suit.
 * @param {{ stage: string }} props
 */
export default function CraftDrawing({ stage }) {
	if (stage === "finished") {
		return (
			<div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,#1E2740,#0E1424_70%)]">
				<DrawnSuit
					cloth="navy"
					style={{ lapel: "peak" }}
					className="absolute bottom-[6%] left-1/2 h-[86%] -translate-x-1/2"
				/>
			</div>
		);
	}
	return <StageSvg stage={stage} />;
}

function StageSvg({ stage }) {
	const sheen = `${useId().replace(/:/g, "")}-sheen`;
	const Scene = SCENES[stage];
	return (
		<svg viewBox="0 0 400 400" className="absolute inset-0 size-full bg-[#111A2E]" aria-hidden="true">
			<defs>
				<linearGradient id={sheen} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#fff" stopOpacity="0.18" />
					<stop offset="0.5" stopColor="#fff" stopOpacity="0" />
					<stop offset="1" stopColor="#000" stopOpacity="0.3" />
				</linearGradient>
			</defs>
			<Scene sheen={`url(#${sheen})`} />
		</svg>
	);
}
