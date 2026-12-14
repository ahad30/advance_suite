import { contrastLine, shade } from "@/features/Studio/colour";

//* The same weave drawings the seeder uses for library swatches (server/src/seeders/images.ts), at garment scale

const CHECKS = new Set(["glen-check", "windowpane", "tartan"]);

/**
 * An SVG <pattern> for a cloth, to be placed inside <defs>.
 * @param {{ id: string, weave: string, base: string }} props
 */
export default function ClothPattern({ id, weave, base }) {
	const scale = CHECKS.has(weave) ? 0.7 : 0.55;
	const u = (n) => n * scale;
	const line = contrastLine(base, 0.14);
	const fine = contrastLine(base, 0.07);
	const accent = contrastLine(base, 0.3);
	const wrap = (size, body) => (
		<pattern id={id} patternUnits="userSpaceOnUse" width={u(size)} height={u(size)}>
			<rect width={u(size)} height={u(size)} fill={base} />
			{body}
		</pattern>
	);
	switch (weave) {
		case "twill":
		case "silk-twill":
			return wrap(
				28,
				<path
					d={`M0 ${u(28)} L${u(28)} 0 M${u(-7)} ${u(7)} L${u(7)} ${u(-7)} M${u(21)} ${u(35)} L${u(35)} ${u(21)}`}
					stroke={line}
					strokeWidth={u(2)}
				/>,
			);
		case "flannel":
		case "boucle":
			return wrap(
				60,
				Array.from({ length: 14 }, (_, i) => (
					<circle
						key={i}
						cx={u((i * 37) % 60)}
						cy={u((i * 23) % 60)}
						r={u(weave === "boucle" ? 3 + (i % 3) : 1.2)}
						fill={i % 2 ? line : fine}
						opacity={weave === "boucle" ? 0.8 : 0.5}
					/>
				)),
			);
		case "sharkskin":
			return wrap(
				8,
				<>
					<rect width={u(4)} height={u(4)} fill={line} opacity="0.55" />
					<rect x={u(4)} y={u(4)} width={u(4)} height={u(4)} fill={line} opacity="0.55" />
				</>,
			);
		case "herringbone":
			return wrap(
				40,
				<path
					d={`M0 0 L${u(20)} ${u(20)} L0 ${u(40)} M${u(20)} 0 L${u(40)} ${u(20)} L${u(20)} ${u(40)}`}
					fill="none"
					stroke={line}
					strokeWidth={u(3)}
				/>,
			);
		case "glen-check":
			return wrap(
				80,
				<>
					{[0, 6, 12, 40, 44, 48, 52].map((p) => (
						<g key={p}>
							<rect y={u(p)} width={u(80)} height={u(2)} fill={line} opacity="0.6" />
							<rect x={u(p)} width={u(2)} height={u(80)} fill={line} opacity="0.6" />
						</g>
					))}
					<rect x={u(26)} width={u(1.5)} height={u(80)} fill={accent} opacity="0.8" />
					<rect y={u(26)} height={u(1.5)} width={u(80)} fill={accent} opacity="0.8" />
				</>,
			);
		case "windowpane":
			return wrap(
				90,
				<>
					<rect width={u(2)} height={u(90)} fill={accent} />
					<rect height={u(2)} width={u(90)} fill={accent} />
					<path d={`M0 ${u(10)} L${u(10)} 0`} stroke={fine} strokeWidth={u(1)} />
				</>,
			);
		case "tartan":
			return wrap(
				120,
				<>
					<rect width={u(40)} height={u(120)} fill={shade(base, -0.35)} opacity="0.55" />
					<rect height={u(40)} width={u(120)} fill={shade(base, -0.35)} opacity="0.55" />
					<rect x={u(78)} width={u(3)} height={u(120)} fill={accent} />
					<rect y={u(78)} height={u(3)} width={u(120)} fill={accent} />
					<rect x={u(18)} width={u(1.5)} height={u(120)} fill={shade(base, 0.35)} opacity="0.6" />
				</>,
			);
		case "linen":
			return wrap(
				64,
				<>
					{[
						[4, 8, 30],
						[22, 26, 18],
						[40, 12, 24],
						[10, 44, 36],
						[48, 52, 14],
					].map(([x, y, w]) => (
						<rect key={`${x}-${y}`} x={u(x)} y={u(y)} width={u(w)} height={u(1.6)} fill={line} opacity="0.7" />
					))}
					<path d={`M${u(16)} 0 V${u(64)} M${u(48)} 0 V${u(64)}`} stroke={fine} strokeWidth={u(1)} />
				</>,
			);
		case "hopsack":
		case "oxford":
			return wrap(
				12,
				<>
					<rect x={u(1)} y={u(1)} width={u(4)} height={u(4)} fill={line} opacity="0.45" />
					<rect x={u(7)} y={u(7)} width={u(4)} height={u(4)} fill={line} opacity="0.45" />
				</>,
			);
		case "barathea":
			return wrap(
				10,
				<path
					d={`M${u(1)} ${u(4)} l${u(3)} ${u(-2)} M${u(6)} ${u(9)} l${u(3)} ${u(-2)}`}
					stroke={line}
					strokeWidth={u(1.2)}
				/>,
			);
		default:
			return wrap(20, <circle cx={u(10)} cy={u(10)} r={u(0.8)} fill={fine} opacity="0.5" />);
	}
}
