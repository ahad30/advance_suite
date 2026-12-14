import { useId } from "react";
import {
	buttonPositions,
	CANVAS,
	creaseX,
	cuffButtons,
	dartPaths,
	insideFrontPanels,
	jacketPath,
	lapelPath,
	legPath,
	overlapEdge,
	pocketLayout,
	shirtPath,
	sleevePath,
	tiePath,
} from "@/features/Studio/suitShapes";
import ClothPattern from "@/features/Studio/ClothPattern";
import { shade, weaveFromLabel } from "@/features/Studio/colour";
import { BUTTON_MATERIALS, LABEL_STYLES, LININGS } from "@/utils/studioConfig";

/**
 * @typedef {object} SuitIllustrationProps
 * @property {import("@/utils/studioConfig").StudioConfig} config
 * @property {{ name: string, colorHex: string, weave: string } | undefined} fabric
 * @property {import("@/utils/studioConfig").PrivateLabel} [privateLabel]
 * @property {string} [className]
 */

const MIRROR = `translate(${CANVAS.width} 0) scale(-1 1)`;

/**
 * A layered SVG drawing of the configured suit: cloth texture from the fabric library, cut and details from the choices.
 * It is an illustration for discussing a design, not a fitting or a photographic preview.
 * @param {SuitIllustrationProps} props
 */
export default function SuitIllustration({ config, fabric, privateLabel, className }) {
	const uid = useId().replace(/:/g, "");
	const id = (name) => `${uid}-${name}`;
	const url = (name) => `url(#${id(name)})`;
	const base = fabric?.colorHex ?? "#1F2A44";
	const edge = shade(base, -0.45);
	const stitch = shade(base, 0.32);
	const lining = LININGS.find((l) => l.key === config.lining) ?? LININGS[0];
	const material = BUTTON_MATERIALS.find((m) => m.key === config.material) ?? BUTTON_MATERIALS[0];
	const labelStyle = LABEL_STYLES.find((s) => s.key === privateLabel?.labelStyle) ?? LABEL_STYLES[0];
	const { fit, breasted, buttons, lapel, pockets, view } = config;
	const tie = base && parseInt(base.slice(1, 3), 16) > 150 ? "#1F2A44" : "#5C1E2B";
	const layout = pocketLayout(fit);
	const isInside = view === "inside";
	const showLabel = privateLabel?.enabled;
	const brand = (privateLabel?.brand || "Your label").toUpperCase();

	const clothFill = (key = "cloth") => url(key);

	const renderButton = ({ x, y, r = 9 }) => (
		<g key={`${x}-${y}`} data-part="button">
			<circle cx={x} cy={y + 1.5} r={r} fill="#000" opacity="0.25" />
			<circle cx={x} cy={y} r={r} fill={url("button")} stroke={shade(material.colours[1], -0.3)} strokeWidth="0.8" />
			<circle
				cx={x}
				cy={y}
				r={r * 0.62}
				fill="none"
				stroke={shade(material.colours[1], -0.2)}
				strokeWidth="0.6"
				opacity="0.7"
			/>
			{[
				[-2.2, -2.2],
				[2.2, -2.2],
				[-2.2, 2.2],
				[2.2, 2.2],
			].map(([dx, dy]) => (
				<circle
					key={`${dx}${dy}`}
					cx={x + dx * (r / 9)}
					cy={y + dy * (r / 9)}
					r={r * 0.11}
					fill={shade(material.colours[1], -0.5)}
				/>
			))}
		</g>
	);

	const renderPocket = (cx) => {
		const w = layout.width;
		const y = layout.hipY;
		if (pockets === "patch") {
			return (
				<g key={cx} data-part="pocket-patch">
					<rect
						x={cx - w / 2 - 3}
						y={y - 12}
						width={w + 6}
						height={86}
						rx="7"
						fill={clothFill()}
						stroke={edge}
						strokeWidth="1"
					/>
					<rect x={cx - w / 2 - 3} y={y - 12} width={w + 6} height={86} rx="7" fill="#000" opacity="0.06" />
					<rect
						x={cx - w / 2 + 2}
						y={y - 7}
						width={w - 4}
						height={76}
						rx="5"
						fill="none"
						stroke={stitch}
						strokeWidth="0.9"
						strokeDasharray="2 3"
						opacity="0.8"
					/>
					<path d={`M ${cx - w / 2 - 3} ${y + 2} H ${cx + w / 2 + 3}`} stroke={edge} strokeWidth="0.8" opacity="0.6" />
				</g>
			);
		}
		if (pockets === "jetted") {
			return (
				<g key={cx} data-part="pocket-jetted">
					<rect x={cx - w / 2} y={y + 2} width={w} height={6} rx="1" fill={shade(base, -0.55)} />
					<path
						d={`M ${cx - w / 2} ${y + 1} H ${cx + w / 2} M ${cx - w / 2} ${y + 9} H ${cx + w / 2}`}
						stroke={stitch}
						strokeWidth="0.9"
						opacity="0.7"
					/>
				</g>
			);
		}
		return (
			<g key={cx} data-part="pocket-flap">
				<path d={`M ${cx - w / 2} ${y + 26} H ${cx + w / 2}`} stroke="#000" strokeWidth="3" opacity="0.18" />
				<path
					d={`M ${cx - w / 2} ${y} H ${cx + w / 2} L ${cx + w / 2 - 1} ${y + 22} Q ${cx + w / 2 - 2} ${y + 25} ${cx + w / 2 - 6} ${y + 25} H ${cx - w / 2 + 6} Q ${cx - w / 2 + 2} ${y + 25} ${cx - w / 2 + 1} ${y + 22} Z`}
					fill={clothFill()}
					stroke={edge}
					strokeWidth="1"
				/>
				<path
					d={`M ${cx - w / 2 + 4} ${y + 21} H ${cx + w / 2 - 4}`}
					stroke={stitch}
					strokeWidth="0.8"
					strokeDasharray="2 3"
					opacity="0.7"
				/>
				<path d={`M ${cx - w / 2} ${y} H ${cx + w / 2}`} stroke={shade(base, -0.6)} strokeWidth="2" />
			</g>
		);
	};

	const renderLabel = ({ x, y, vertical = false }) => {
		const width = vertical ? 30 : 84;
		const height = vertical ? 78 : 30;
		return (
			<g data-part="brand-label" transform={vertical ? `rotate(-90 ${x} ${y})` : undefined}>
				<rect
					x={x - (vertical ? height : width) / 2}
					y={y - (vertical ? width : height) / 2}
					width={vertical ? height : width}
					height={vertical ? width : height}
					fill={labelStyle.background}
					stroke={shade(labelStyle.background, -0.25)}
					strokeWidth="0.8"
				/>
				{labelStyle.kind === "woven" && (
					<rect
						x={x - (vertical ? height : width) / 2}
						y={y - (vertical ? width : height) / 2}
						width={vertical ? height : width}
						height={vertical ? width : height}
						fill={url("weave")}
						opacity="0.35"
					/>
				)}
				<text
					x={x}
					y={y + 3.5}
					textAnchor="middle"
					fontFamily="var(--font-display), Georgia, serif"
					fontSize={brand.length > 12 ? 7 : 9}
					letterSpacing="1.6"
					fill={labelStyle.ink}
				>
					{brand}
				</text>
				{[-1, 1].map((d) => (
					<path
						key={d}
						d={`M ${x + d * ((vertical ? height : width) / 2 - 3)} ${y - (vertical ? width : height) / 2 + 3} v ${(vertical ? width : height) - 6}`}
						stroke={shade(labelStyle.background, -0.3)}
						strokeWidth="0.7"
						strokeDasharray="1.5 2"
					/>
				))}
			</g>
		);
	};

	const panels = insideFrontPanels(fit);
	const labelSpot =
		privateLabel?.placement === "inner-pocket"
			? { x: panels[0].pocket.x, y: panels[0].pocket.y - 30 }
			: privateLabel?.placement === "facing"
				? { x: 300 - 84, y: layout.hipY - 30, vertical: true }
				: { x: 300, y: 150 };

	return (
		<svg
			viewBox={`0 0 ${CANVAS.width} ${CANVAS.height}`}
			role="img"
			aria-label={`Illustration of the configured suit, ${isInside ? "inside" : "front"} view`}
			className={className}
			data-testid="studio-preview"
			data-view={view}
			data-lapel={lapel}
			data-breasted={breasted}
			data-buttons={buttons}
			data-fit={fit}
			data-material={config.material}
			data-lining={config.lining}
			data-pockets={pockets}
			data-fabric={config.fabric}
		>
			<defs>
				<ClothPattern id={id("cloth")} weave={weaveFromLabel(fabric?.weave)} base={base} />
				<pattern id={id("lining")} patternUnits="userSpaceOnUse" width="44" height="44">
					<rect width="44" height="44" fill={lining.hex} />
					{lining.tier === "paisley" ? (
						<g fill="none" stroke={lining.accent} strokeWidth="1.1" opacity="0.75">
							<path d="M14 8 C 22 6 26 16 20 22 C 16 26 10 22 12 17 C 13 14 17 14 17 17" />
							<path
								d="M36 30 C 44 28 48 38 42 44 C 38 48 32 44 34 39 C 35 36 39 36 39 39"
								transform="translate(-14 -4)"
							/>
							<circle cx="34" cy="10" r="1.3" fill={lining.accent} />
							<circle cx="8" cy="34" r="1.3" fill={lining.accent} />
						</g>
					) : (
						<path d="M0 44 L44 0" stroke={shade(lining.hex, 0.12)} strokeWidth="0.6" opacity="0.6" />
					)}
				</pattern>
				<pattern id={id("weave")} patternUnits="userSpaceOnUse" width="3" height="3">
					<path d="M0 0 L3 3" stroke="#000" strokeWidth="0.4" opacity="0.5" />
				</pattern>
				<radialGradient id={id("button")} cx="35%" cy="30%" r="75%">
					<stop offset="0%" stopColor={material.colours[0]} />
					<stop offset="100%" stopColor={material.colours[1]} />
				</radialGradient>
				<linearGradient id={id("body-shade")} x1="0" x2="1" y1="0" y2="0">
					<stop offset="0%" stopColor="#000" stopOpacity="0.34" />
					<stop offset="16%" stopColor="#000" stopOpacity="0.1" />
					<stop offset="46%" stopColor="#fff" stopOpacity="0.05" />
					<stop offset="84%" stopColor="#000" stopOpacity="0.08" />
					<stop offset="100%" stopColor="#000" stopOpacity="0.32" />
				</linearGradient>
				<linearGradient id={id("vertical-shade")} x1="0" x2="0" y1="0" y2="1">
					<stop offset="0%" stopColor="#fff" stopOpacity="0.08" />
					<stop offset="55%" stopColor="#fff" stopOpacity="0" />
					<stop offset="100%" stopColor="#000" stopOpacity="0.16" />
				</linearGradient>
				<linearGradient id={id("sleeve-shade")} x1="0" x2="1" y1="0" y2="0">
					<stop offset="0%" stopColor="#000" stopOpacity="0.36" />
					<stop offset="55%" stopColor="#000" stopOpacity="0.06" />
					<stop offset="100%" stopColor="#000" stopOpacity="0.22" />
				</linearGradient>
				<linearGradient id={id("sleeve-shade-r")} x1="1" x2="0" y1="0" y2="0">
					<stop offset="0%" stopColor="#000" stopOpacity="0.36" />
					<stop offset="55%" stopColor="#000" stopOpacity="0.06" />
					<stop offset="100%" stopColor="#000" stopOpacity="0.22" />
				</linearGradient>
				<linearGradient id={id("leg-shade")} x1="0" x2="1" y1="0" y2="0">
					<stop offset="0%" stopColor="#000" stopOpacity="0.3" />
					<stop offset="48%" stopColor="#fff" stopOpacity="0.06" />
					<stop offset="100%" stopColor="#000" stopOpacity="0.24" />
				</linearGradient>
				<linearGradient id={id("lapel-shade")} x1="0" x2="1" y1="0" y2="0">
					<stop offset="0%" stopColor="#000" stopOpacity="0.18" />
					<stop offset="70%" stopColor="#fff" stopOpacity="0.07" />
					<stop offset="100%" stopColor="#000" stopOpacity="0.28" />
				</linearGradient>
				<clipPath id={id("jacket")}>
					<path d={jacketPath(fit, breasted, buttons)} />
				</clipPath>
				<filter id={id("lift")} x="-20%" y="-10%" width="140%" height="130%">
					<feDropShadow dx="0" dy="8" stdDeviation="10" floodColor="#1a1611" floodOpacity="0.22" />
				</filter>
			</defs>

			<ellipse cx="300" cy="808" rx="150" ry="9" fill="#1a1611" opacity="0.12" />

			<g data-part="trousers">
				{[-1, 1].map((dir) => (
					<g key={dir}>
						<path d={legPath(fit, dir)} fill={clothFill()} stroke={edge} strokeWidth="1" />
						<path d={legPath(fit, dir)} fill={url("leg-shade")} />
						<path
							d={`M ${creaseX(fit, dir)} 520 L ${creaseX(fit, dir) + dir * 2} 800`}
							stroke="#fff"
							strokeOpacity="0.16"
							strokeWidth="1.4"
						/>
					</g>
				))}
			</g>

			<g filter={url("lift")}>
				{isInside ? (
					<g data-part="interior">
						<path d={jacketPath(fit, "double", 6)} fill={url("lining")} stroke={edge} strokeWidth="1" />
						<path d="M 300 132 V 470" stroke="#000" strokeOpacity="0.22" strokeWidth="1.2" />
						<path d="M 296 132 V 470 M 304 132 V 470" stroke="#fff" strokeOpacity="0.08" strokeWidth="1" />
						<path
							d={`M 264 112 Q 300 128 336 112 L 330 132 Q 300 142 270 132 Z`}
							fill={shade(base, -0.25)}
							stroke={edge}
							strokeWidth="0.8"
						/>
						{panels.map((panel) => (
							<g key={panel.dir}>
								<path d={panel.panel} fill={url("lining")} stroke={edge} strokeWidth="1" />
								<path d={panel.panel} fill={url("body-shade")} opacity="0.7" />
								<path d={panel.facing} fill={clothFill()} stroke={edge} strokeWidth="0.9" />
								<path d={panel.facing} fill="#000" opacity="0.1" />
								<path
									d={panel.facing}
									fill="none"
									stroke="#000"
									strokeOpacity="0.25"
									strokeWidth="3"
									transform={`translate(${panel.dir * 2} 0)`}
								/>
								<g data-part="inside-pocket">
									<rect
										x={panel.pocket.x - 24}
										y={panel.pocket.y}
										width="48"
										height="7"
										rx="1.5"
										fill={clothFill()}
										stroke={edge}
										strokeWidth="0.7"
									/>
									<rect
										x={panel.pocket.x - 22}
										y={panel.pocket.y + 2.6}
										width="44"
										height="1.8"
										fill={shade(base, -0.6)}
									/>
									<path
										d={`M ${panel.pocket.x - 22} ${panel.pocket.y + 10} q 22 8 44 0`}
										stroke="#000"
										strokeOpacity="0.15"
										fill="none"
									/>
								</g>
							</g>
						))}
						{config.monogram && (
							<text
								x={panels[0].pocket.x}
								y={panels[0].pocket.y + 46}
								textAnchor="middle"
								fontFamily="var(--font-display), Georgia, serif"
								fontStyle="italic"
								fontSize="26"
								letterSpacing="2"
								fill="#C9A866"
								stroke="#6E5528"
								strokeWidth="0.4"
								data-part="monogram"
							>
								{config.monogram}
							</text>
						)}
						{showLabel && renderLabel(labelSpot)}
					</g>
				) : (
					<g data-part="jacket">
						<path d="M 266 104 Q 300 120 334 104 Q 300 96 266 104 Z" fill={shade(base, -0.5)} />
						<path d={jacketPath(fit, breasted, buttons)} fill={clothFill()} stroke={edge} strokeWidth="1.1" />
						<g clipPath={url("jacket")}>
							<rect width="600" height="820" fill={url("body-shade")} />
							<rect width="600" height="820" fill={url("vertical-shade")} />
							{dartPaths(fit).map((d) => (
								<path key={d} d={d} stroke={edge} strokeWidth="0.9" fill="none" opacity="0.35" />
							))}
						</g>
						<path d={shirtPath(breasted, buttons)} fill="#F6F4EF" />
						<path
							d="M 264 104 L 292 132 L 286 148 L 262 116 Z M 336 104 L 308 132 L 314 148 L 338 116 Z"
							fill="#FFFFFF"
							stroke="#D9D4CA"
							strokeWidth="0.8"
						/>
						<path d={tiePath(breasted, buttons)} fill={tie} />
						<path d={tiePath(breasted, buttons)} fill={url("weave")} opacity="0.25" />
						{breasted === "double" && (
							<path d={overlapEdge(fit, buttons)} stroke={edge} strokeWidth="1.3" fill="none" data-part="overlap" />
						)}
						{[false, true].map((mirrored) => (
							<g key={String(mirrored)} transform={mirrored ? MIRROR : undefined} data-part={`lapel-${lapel}`}>
								<path
									d={lapelPath(lapel, breasted, buttons)}
									fill={clothFill()}
									stroke={edge}
									strokeWidth="1.1"
								/>
								<path d={lapelPath(lapel, breasted, buttons)} fill={url("lapel-shade")} />
								<path
									d={lapelPath(lapel, breasted, buttons)}
									fill="none"
									stroke={stitch}
									strokeWidth="0.7"
									strokeDasharray="1.5 3.5"
									opacity="0.55"
									transform="translate(1.5 0)"
								/>
							</g>
						))}
						<path
							d="M 370 226 l 16 -5"
							stroke={shade(base, -0.6)}
							strokeWidth="2.4"
							strokeLinecap="round"
							data-part="lapel-buttonhole"
						/>
						{pockets === "patch" ? (
							<g data-part="breast-pocket">
								<rect
									x={layout.breast.x - 26}
									y={layout.breast.y - 8}
									width="54"
									height="48"
									rx="5"
									fill={clothFill()}
									stroke={edge}
									strokeWidth="0.9"
								/>
								<rect
									x={layout.breast.x - 22}
									y={layout.breast.y - 4}
									width="46"
									height="40"
									rx="4"
									fill="none"
									stroke={stitch}
									strokeWidth="0.8"
									strokeDasharray="2 3"
									opacity="0.8"
								/>
							</g>
						) : (
							<g data-part="breast-pocket" transform={`rotate(-6 ${layout.breast.x} ${layout.breast.y})`}>
								<rect
									x={layout.breast.x - 30}
									y={layout.breast.y}
									width="60"
									height="12"
									fill={clothFill()}
									stroke={edge}
									strokeWidth="0.9"
								/>
								<rect
									x={layout.breast.x - 30}
									y={layout.breast.y}
									width="60"
									height="12"
									fill="#fff"
									opacity="0.06"
								/>
							</g>
						)}
						{renderPocket(layout.left)}
						{renderPocket(layout.right)}
						{buttonPositions(breasted, buttons).map((b) => renderButton(b))}
					</g>
				)}

				{[-1, 1].map((dir) => (
					<g key={dir} data-part="sleeve">
						<path d={sleevePath(fit, dir)} fill={clothFill()} stroke={edge} strokeWidth="1.1" />
						<path d={sleevePath(fit, dir)} fill={url(dir === 1 ? "sleeve-shade-r" : "sleeve-shade")} />
						{cuffButtons(fit, dir).map((b) => renderButton({ ...b, r: 4.2 }))}
					</g>
				))}
			</g>
		</svg>
	);
}
