import { useId } from "react";
import { SCENE_CLOTHS } from "@/content/heroSlides";
import ClothPattern from "@/features/Studio/ClothPattern";
import { weaveFromLabel } from "@/features/Studio/colour";

/**
 * A perforated postage stamp cut from one of the house cloths, with a postmark over its corner.
 * @param {{ cloth?: keyof typeof SCENE_CLOTHS, className?: string }} props
 */
export default function PostageStamp({ cloth = "windowpane", className }) {
	const uid = useId().replace(/:/g, "");
	const c = SCENE_CLOTHS[cloth];
	const holes = Array.from({ length: 11 }, (_, i) => 8 + i * 13);
	return (
		<svg viewBox="0 0 150 180" className={className} aria-hidden="true">
			<defs>
				<ClothPattern id={`${uid}-cloth`} weave={weaveFromLabel(c.weave)} base={c.colorHex} />
				<mask id={`${uid}-perf`}>
					<rect width="150" height="180" fill="#fff" />
					{holes.map((x) => (
						<g key={x} fill="#000">
							<circle cx={x * (150 / 146)} cy="0" r="4" />
							<circle cx={x * (150 / 146)} cy="180" r="4" />
						</g>
					))}
					{Array.from({ length: 13 }, (_, i) => 8 + i * 13.5).map((y) => (
						<g key={y} fill="#000">
							<circle cx="0" cy={y} r="4" />
							<circle cx="150" cy={y} r="4" />
						</g>
					))}
				</mask>
			</defs>
			<g mask={`url(#${uid}-perf)`}>
				<rect width="150" height="180" fill="#F3EEE4" />
				<rect x="12" y="12" width="126" height="120" fill={`url(#${uid}-cloth)`} />
				<text
					x="75"
					y="152"
					textAnchor="middle"
					fontFamily="var(--font-display), Georgia, serif"
					fontSize="13"
					fill="#1E1C1A"
				>
					{c.name}
				</text>
				<text x="75" y="168" textAnchor="middle" fontSize="7" letterSpacing="2" fill="#6B655C">
					ADVANCE SUITE
				</text>
			</g>
			<g fill="none" stroke="#9C2F2F" strokeOpacity="0.55" strokeWidth="1.6" transform="translate(112 30) rotate(-14)">
				<circle r="26" />
				<circle r="20" />
				<text y="3" textAnchor="middle" fontSize="7" letterSpacing="1.5" fill="#9C2F2F" stroke="none" fillOpacity="0.7">
					LETTERS
				</text>
				<path d="M-60 -6 q10 -6 20 0 t20 0 M-60 4 q10 -6 20 0 t20 0" />
			</g>
		</svg>
	);
}
