import { LABEL_STYLES } from "@/utils/studioConfig";

/**
 * A simple drawing of the chosen packaging with the brand name on it. An illustrative concept, not a production proof.
 * @param {{ packaging: string, brand: string, labelStyle: string }} props
 */
export default function PackagingPreview({ packaging, brand, labelStyle }) {
	const style = LABEL_STYLES.find((s) => s.key === labelStyle) ?? LABEL_STYLES[0];
	const name = (brand || "Your label").toUpperCase();
	const text = (x, y, size, fill = style.ink) => (
		<text
			x={x}
			y={y}
			textAnchor="middle"
			fontFamily="var(--font-display), Georgia, serif"
			fontSize={size}
			letterSpacing="2"
			fill={fill}
		>
			{name}
		</text>
	);
	return (
		<svg
			viewBox="0 0 240 180"
			role="img"
			aria-label={`Illustration of the ${packaging.replace("-", " ")} with the brand name`}
			className="h-auto w-full"
			data-testid="studio-packaging-preview"
			data-packaging={packaging}
		>
			<rect width="240" height="180" fill="#EFE9DD" />
			<ellipse cx="120" cy="168" rx="86" ry="5" fill="#000" opacity="0.1" />
			{packaging === "gift-box" && (
				<g>
					<path d="M44 74 L120 52 L196 74 L120 96 Z" fill={style.background} stroke="#000" strokeOpacity="0.2" />
					<path d="M44 74 L44 134 L120 160 L120 96 Z" fill={style.background} />
					<path d="M44 74 L44 134 L120 160 L120 96 Z" fill="#000" opacity="0.18" />
					<path d="M196 74 L196 134 L120 160 L120 96 Z" fill={style.background} />
					<path d="M196 74 L196 134 L120 160 L120 96 Z" fill="#000" opacity="0.06" />
					<g transform="matrix(1 -0.29 0 1 0 0)">{text(158, 160, 8)}</g>
				</g>
			)}
			{packaging === "garment-bag" && (
				<g>
					<path d="M120 14 q 8 0 8 8 q 0 6 -8 10" fill="none" stroke="#8C6B2E" strokeWidth="2.4" />
					<path
						d="M78 40 Q120 28 162 40 L170 162 Q120 168 70 162 Z"
						fill={style.background}
						stroke="#000"
						strokeOpacity="0.2"
					/>
					<path d="M120 36 V 164" stroke="#000" strokeOpacity="0.22" strokeDasharray="2 2" />
					<path d="M78 40 Q120 28 162 40 L170 162 Q120 168 70 162 Z" fill="url(#bag-sheen)" />
					<defs>
						<linearGradient id="bag-sheen" x1="0" x2="1">
							<stop offset="0" stopColor="#000" stopOpacity="0.18" />
							<stop offset="0.5" stopColor="#fff" stopOpacity="0.08" />
							<stop offset="1" stopColor="#000" stopOpacity="0.14" />
						</linearGradient>
					</defs>
					<rect x="86" y="70" width="68" height="22" fill={style.background} />
					{text(120, 85, 9)}
				</g>
			)}
			{packaging === "tissue-wrap" && (
				<g>
					<path
						d="M40 70 L120 50 L200 70 L200 140 L120 160 L40 140 Z"
						fill="#F7F3EA"
						stroke="#000"
						strokeOpacity="0.12"
					/>
					<path d="M40 70 L120 96 L200 70 M120 96 V160" stroke="#000" strokeOpacity="0.1" fill="none" />
					<path d="M60 76 L120 96 L180 76" stroke="#000" strokeOpacity="0.06" fill="none" />
					<circle cx="120" cy="96" r="22" fill={style.background} stroke="#000" strokeOpacity="0.15" />
					<text
						x="120"
						y="99"
						textAnchor="middle"
						fontFamily="var(--font-display), Georgia, serif"
						fontSize={name.length > 10 ? 5 : 7}
						letterSpacing="1"
						fill={style.ink}
					>
						{name}
					</text>
				</g>
			)}
		</svg>
	);
}
