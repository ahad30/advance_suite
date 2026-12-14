const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));

/**
 * Darkens (amount < 0) or lightens (amount > 0) a #rrggbb colour toward black or white.
 * @param {string} hex
 * @param {number} amount -1 to 1
 */
export function shade(hex, amount) {
	const h = /^#[0-9a-f]{6}$/i.test(hex) ? hex : "#1F2A44";
	const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
	const target = amount < 0 ? 0 : 255;
	const t = Math.abs(amount);
	return `#${[r, g, b]
		.map((c) =>
			clamp(c + (target - c) * t)
				.toString(16)
				.padStart(2, "0"),
		)
		.join("")}`;
}

const luminance = (hex) => {
	const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
	return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
};

/** A thread colour that shows against the cloth: darker on light cloth, lighter on dark. */
export const contrastLine = (hex, amount = 0.18) => (luminance(hex) > 0.6 ? shade(hex, -amount) : shade(hex, amount));

/**
 * The drawing's weave key for a fabric's weave label ("Bouclé" → "boucle", "Glen check" → "glen-check").
 * @param {string} label
 */
export function weaveFromLabel(label) {
	const w = (label ?? "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
	const known = [
		"silk twill",
		"twill",
		"flannel",
		"boucle",
		"sharkskin",
		"herringbone",
		"glen",
		"windowpane",
		"tartan",
		"linen",
		"hopsack",
		"oxford",
		"grenadine",
		"barathea",
		"poplin",
		"velvet",
	];
	const hit = known.find((k) => w.includes(k));
	if (!hit) return "plain";
	return { "silk twill": "silk-twill", glen: "glen-check" }[hit] ?? hit;
}
