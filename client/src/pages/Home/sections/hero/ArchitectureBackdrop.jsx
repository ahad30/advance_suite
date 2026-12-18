import { useId } from "react";

const TONES = {
	night: {
		wall: ["#0C1222", "#172038"],
		opening: ["#2A3654", "#111829"],
		soffit: "#0A0F1C",
		trim: "#CDB98F",
		trimOpacity: 0.16,
		floor: ["#141B2E", "#090D17"],
		light: "#F4E9D0",
		lightOpacity: 0.09,
		shade: "#05080F",
	},
	charcoal: {
		wall: ["#121316", "#1F2126"],
		opening: ["#363A43", "#17191D"],
		soffit: "#0C0D0F",
		trim: "#CDB98F",
		trimOpacity: 0.14,
		floor: ["#1A1C20", "#0B0C0E"],
		light: "#F7EEDB",
		lightOpacity: 0.11,
		shade: "#050506",
	},
	gallery: {
		wall: ["#2B2925", "#1C1B1D"],
		opening: ["#4A453D", "#23211F"],
		soffit: "#151416",
		trim: "#CDB98F",
		trimOpacity: 0.22,
		floor: ["#2A2724", "#121214"],
		light: "#F7EEDB",
		lightOpacity: 0.2,
		shade: "#08080A",
	},
	ivory: {
		wall: ["#EEE7D9", "#E2D8C6"],
		opening: ["#D6CAB3", "#E9E1D1"],
		soffit: "#C9BBA0",
		trim: "#A88F62",
		trimOpacity: 0.3,
		floor: ["#DDD2BE", "#CFC2AA"],
		light: "#FFFFFF",
		lightOpacity: 0.4,
		shade: "#5A4A2E",
	},
};

const ARCH_CENTRES = [100, 420, 740, 1060, 1380, 1700];
const HALF = 112;
const SPRING = 360;
const FLOOR = 770;

const opening = (x) => `M ${x - HALF} ${FLOOR} V ${SPRING} A ${HALF} ${HALF} 0 0 1 ${x + HALF} ${SPRING} V ${FLOOR} Z`;

/**
 * A drawn colonnade with soft directional light, the stand-in for the architectural photography slot.
 * @param {{ tone?: keyof typeof TONES, className?: string }} props
 */
export default function ArchitectureBackdrop({ tone = "night", className }) {
	const t = TONES[tone];
	const uid = useId().replace(/:/g, "");
	const id = (name) => `${uid}-${name}`;
	const url = (name) => `url(#${id(name)})`;

	return (
		<svg
			viewBox="0 0 1600 900"
			preserveAspectRatio="xMidYMax slice"
			className={className}
			aria-hidden="true"
			focusable="false"
			data-testid="hero-backdrop"
		>
			<defs>
				<linearGradient id={id("wall")} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor={t.wall[0]} />
					<stop offset="1" stopColor={t.wall[1]} />
				</linearGradient>
				<linearGradient id={id("opening")} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor={t.opening[0]} />
					<stop offset="1" stopColor={t.opening[1]} />
				</linearGradient>
				<linearGradient id={id("jamb")} x1="0" y1="0" x2="1" y2="0">
					<stop offset="0" stopColor={t.soffit} stopOpacity="0.85" />
					<stop offset="1" stopColor={t.soffit} stopOpacity="0" />
				</linearGradient>
				<linearGradient id={id("floor")} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor={t.floor[0]} />
					<stop offset="1" stopColor={t.floor[1]} />
				</linearGradient>
				<linearGradient id={id("beam")} x1="1" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor={t.light} stopOpacity={t.lightOpacity} />
					<stop offset="0.7" stopColor={t.light} stopOpacity={t.lightOpacity * 0.25} />
					<stop offset="1" stopColor={t.light} stopOpacity="0" />
				</linearGradient>
				<linearGradient id={id("reflection")} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor={t.opening[0]} stopOpacity="0.28" />
					<stop offset="1" stopColor={t.opening[0]} stopOpacity="0" />
				</linearGradient>
				<radialGradient id={id("vignette")} cx="0.62" cy="0.45" r="0.85">
					<stop offset="0.45" stopColor={t.shade} stopOpacity="0" />
					<stop offset="1" stopColor={t.shade} stopOpacity={tone === "ivory" ? 0.16 : 0.7} />
				</radialGradient>
			</defs>

			<rect width="1600" height="900" fill={url("wall")} />

			<rect y="118" width="1600" height="10" fill={t.trim} opacity={t.trimOpacity * 0.8} />
			<rect y="134" width="1600" height="2" fill={t.trim} opacity={t.trimOpacity * 0.6} />

			{ARCH_CENTRES.map((x) => (
				<g key={x}>
					<path d={opening(x)} fill={url("opening")} />
					<path
						d={`M ${x - HALF} ${FLOOR} V ${SPRING} A ${HALF} ${HALF} 0 0 1 ${x - HALF + 26} ${SPRING - 74} V ${FLOOR} Z`}
						fill={url("jamb")}
					/>
					<path d={opening(x)} fill="none" stroke={t.trim} strokeOpacity={t.trimOpacity} strokeWidth="2" />
					<path
						d={`M ${x - HALF - 14} ${FLOOR} V ${SPRING} A ${HALF + 14} ${HALF + 14} 0 0 1 ${x + HALF + 14} ${SPRING} V ${FLOOR}`}
						fill="none"
						stroke={t.trim}
						strokeOpacity={t.trimOpacity * 0.45}
						strokeWidth="1"
					/>
				</g>
			))}

			<rect y={FLOOR} width="1600" height={900 - FLOOR} fill={url("floor")} />
			<rect y={FLOOR} width="1600" height="1.5" fill={t.trim} opacity={t.trimOpacity} />
			{ARCH_CENTRES.map((x) => (
				<path
					key={x}
					d={`M ${x - HALF} ${FLOOR} H ${x + HALF} L ${x + HALF + 30} 900 H ${x - HALF + 30} Z`}
					fill={url("reflection")}
				/>
			))}

			<path d="M 1180 0 H 1600 V 120 L 880 900 H 430 Z" fill={url("beam")} />
			<path d="M 1460 0 H 1600 L 1120 900 H 980 Z" fill={url("beam")} opacity="0.6" />

			<rect width="1600" height="900" fill={url("vignette")} />
		</svg>
	);
}
