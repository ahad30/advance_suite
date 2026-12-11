import { storage } from "@libs/storage/storage";
import sharp from "sharp";
import type { FabricDef, Weave } from "./demo-data/fabrics";
import type { GarmentKind } from "./demo-data/products";

//* Demo artwork rendered from SVG (cloth textures, garment silhouettes); bump the version when drawings change, files are cached by path
export const SEED_IMAGE_VERSION = "v1";
const ROOT = `uploads/seed/${SEED_IMAGE_VERSION}`;

export interface RenderedImage {
	url: string;
	width: number;
	height: number;
	blurDataUrl: string;
}

export interface Swatch {
	weave: Weave | "plain";
	base: string;
	accent?: string;
}

export type ImageView = "front" | "back" | "detail" | "lifestyle";

// ---------- colour helpers ----------

const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
const hexToRgb = (hex: string): [number, number, number] => {
	const h = hex.replace("#", "");
	return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
};
const rgbToHex = (r: number, g: number, b: number) => `#${[r, g, b].map((v) => clamp(v).toString(16).padStart(2, "0")).join("")}`;
/** amount -1..1: negative darkens toward black, positive lightens toward white */
export const shade = (hex: string, amount: number): string => {
	const [r, g, b] = hexToRgb(hex);
	const target = amount < 0 ? 0 : 255;
	const t = Math.abs(amount);
	return rgbToHex(r + (target - r) * t, g + (target - g) * t, b + (target - b) * t);
};
const luminance = (hex: string) => {
	const [r, g, b] = hexToRgb(hex);
	return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
};
const isLight = (hex: string) => luminance(hex) > 0.6;
const contrastLine = (hex: string, amount = 0.18) => (isLight(hex) ? shade(hex, -amount) : shade(hex, amount));

// ---------- cloth textures ----------

/** An SVG <pattern> that tiles the cloth; `scale` enlarges it for close-up detail shots. */
function patternDef(id: string, s: Swatch, scale = 1): string {
	const base = s.base;
	const line = contrastLine(base, 0.14);
	const fine = contrastLine(base, 0.07);
	const accent = s.accent ?? contrastLine(base, 0.3);
	const u = (n: number) => n * scale;
	const wrap = (size: number, body: string, w = size, h = size) =>
		`<pattern id="${id}" patternUnits="userSpaceOnUse" width="${u(w)}" height="${u(h)}"><rect width="${u(w)}" height="${u(h)}" fill="${base}"/>${body}</pattern>`;

	switch (s.weave) {
		case "twill":
		case "silk-twill": {
			const motif =
				s.weave === "silk-twill"
					? `<circle cx="${u(14)}" cy="${u(14)}" r="${u(4)}" fill="none" stroke="${accent}" stroke-width="${u(1.4)}"/>`
					: "";
			return wrap(
				28,
				`<path d="M0 ${u(28)} L${u(28)} 0 M${u(-7)} ${u(7)} L${u(7)} ${u(-7)} M${u(21)} ${u(35)} L${u(35)} ${u(21)}" stroke="${line}" stroke-width="${u(2)}"/>${motif}`,
			);
		}
		case "flannel":
		case "boucle": {
			const dots = Array.from({ length: 14 }, (_, i) => {
				const x = (i * 37) % 60;
				const y = (i * 23) % 60;
				const r = s.weave === "boucle" ? 3 + (i % 3) : 1.2;
				return `<circle cx="${u(x)}" cy="${u(y)}" r="${u(r)}" fill="${i % 2 ? line : fine}" opacity="${s.weave === "boucle" ? 0.8 : 0.5}"/>`;
			}).join("");
			return wrap(60, dots);
		}
		case "sharkskin":
			return wrap(
				8,
				`<rect x="0" y="0" width="${u(4)}" height="${u(4)}" fill="${line}" opacity="0.55"/><rect x="${u(4)}" y="${u(4)}" width="${u(4)}" height="${u(4)}" fill="${line}" opacity="0.55"/>`,
			);
		case "herringbone":
			return wrap(
				40,
				`<path d="M0 0 L${u(20)} ${u(20)} L0 ${u(40)} M${u(20)} 0 L${u(40)} ${u(20)} L${u(20)} ${u(40)}" fill="none" stroke="${line}" stroke-width="${u(3)}"/>`,
				40,
				40,
			);
		case "glen-check": {
			const bars = (o: string) =>
				[0, 6, 12, 40, 44, 48, 52]
					.map(
						(p) =>
							`<rect ${o === "h" ? `y="${u(p)}" width="${u(80)}" height="${u(2)}"` : `x="${u(p)}" height="${u(80)}" width="${u(2)}"`} fill="${line}" opacity="0.6"/>`,
					)
					.join("");
			return wrap(
				80,
				`${bars("h")}${bars("v")}<rect x="${u(26)}" width="${u(1.5)}" height="${u(80)}" fill="${accent}" opacity="0.8"/><rect y="${u(26)}" height="${u(1.5)}" width="${u(80)}" fill="${accent}" opacity="0.8"/>`,
			);
		}
		case "windowpane":
			return wrap(
				90,
				`<rect x="0" width="${u(2)}" height="${u(90)}" fill="${accent}"/><rect y="0" height="${u(2)}" width="${u(90)}" fill="${accent}"/><path d="M0 ${u(10)} L${u(10)} 0" stroke="${fine}" stroke-width="${u(1)}"/>`,
			);
		case "tartan":
			return wrap(
				120,
				`<rect x="0" width="${u(40)}" height="${u(120)}" fill="${shade(base, -0.35)}" opacity="0.55"/><rect y="0" height="${u(40)}" width="${u(120)}" fill="${shade(base, -0.35)}" opacity="0.55"/><rect x="${u(78)}" width="${u(3)}" height="${u(120)}" fill="${accent}"/><rect y="${u(78)}" height="${u(3)}" width="${u(120)}" fill="${accent}"/><rect x="${u(18)}" width="${u(1.5)}" height="${u(120)}" fill="${shade(base, 0.35)}" opacity="0.6"/>`,
			);
		case "linen": {
			const slubs = [
				[4, 8, 30],
				[22, 26, 18],
				[40, 12, 24],
				[10, 44, 36],
				[48, 52, 14],
			]
				.map(
					([x, y, w]) =>
						`<rect x="${u(x)}" y="${u(y)}" width="${u(w)}" height="${u(1.6)}" fill="${line}" opacity="0.7"/>`,
				)
				.join("");
			return wrap(
				64,
				`${slubs}<path d="M${u(16)} 0 V${u(64)} M${u(48)} 0 V${u(64)}" stroke="${fine}" stroke-width="${u(1)}"/>`,
			);
		}
		case "hopsack":
		case "oxford":
			return wrap(
				12,
				`<rect x="${u(1)}" y="${u(1)}" width="${u(4)}" height="${u(4)}" fill="${line}" opacity="0.45"/><rect x="${u(7)}" y="${u(7)}" width="${u(4)}" height="${u(4)}" fill="${line}" opacity="0.45"/>`,
			);
		case "grenadine":
			return wrap(10, `<circle cx="${u(5)}" cy="${u(5)}" r="${u(2.2)}" fill="${shade(base, -0.3)}" opacity="0.75"/>`);
		case "barathea":
			return wrap(
				10,
				`<path d="M${u(1)} ${u(4)} l${u(3)} ${u(-2)} M${u(6)} ${u(9)} l${u(3)} ${u(-2)}" stroke="${line}" stroke-width="${u(1.2)}"/>`,
			);
		case "poplin":
			return wrap(6, `<path d="M0 ${u(3)} H${u(6)}" stroke="${fine}" stroke-width="${u(0.8)}"/>`);
		case "velvet":
		case "plain":
		default:
			return wrap(20, `<circle cx="${u(10)}" cy="${u(10)}" r="${u(0.8)}" fill="${fine}" opacity="0.5"/>`);
	}
}

// ---------- garments (drawn on a 1200 x 1500 canvas) ----------

interface GarmentParts {
	body: string[];
	details: string;
}

const jacketOutline = {
	sleeves: [
		"M408 338 Q330 362 316 456 L276 1062 Q274 1090 302 1092 L350 1094 Q372 1092 374 1068 L392 560 Z",
		"M792 338 Q870 362 884 456 L924 1062 Q926 1090 898 1092 L850 1094 Q828 1092 826 1068 L808 560 Z",
	],
	body: "M522 290 L408 336 Q368 350 362 410 L342 1186 Q342 1214 372 1214 L600 1220 L828 1214 Q858 1214 858 1186 L838 410 Q832 350 792 336 L678 290 Z",
};

function jacket(kind: GarmentKind, view: "front" | "back", s: Swatch): GarmentParts {
	const dark = shade(s.base, -0.35);
	const stitch = contrastLine(s.base, 0.25);
	const satin = kind === "dinner-jacket" || kind === "tuxedo" || (kind === "db-jacket" && s.weave === "barathea");
	const facing = satin ? (isLight(s.base) ? shade(s.base, -0.08) : "#0B0B0D") : shade(s.base, -0.12);
	if (view === "back") {
		return {
			body: [...jacketOutline.sleeves, jacketOutline.body],
			details: `<path d="M600 300 V1218" stroke="${stitch}" stroke-width="3" opacity="0.7"/><path d="M600 1040 V1218" stroke="${dark}" stroke-width="5"/><path d="M522 290 Q600 322 678 290" fill="none" stroke="${dark}" stroke-width="10"/>`,
		};
	}
	const db = kind === "db-jacket";
	const shawl = /dinner/.test(kind) && !db;
	const vBottom = db ? 640 : 760;
	const lapelL = shawl
		? `M524 292 Q472 470 520 ${vBottom - 40} L600 ${vBottom} Q556 560 560 300 Z`
		: `M524 292 L470 380 L500 410 L470 470 L${db ? 560 : 590} ${vBottom} L600 ${vBottom} L560 300 Z`;
	const lapelR = shawl
		? `M676 292 Q728 470 680 ${vBottom - 40} L600 ${vBottom} Q644 560 640 300 Z`
		: `M676 292 L730 380 L700 410 L730 470 L${db ? 640 : 610} ${vBottom} L600 ${vBottom} L640 300 Z`;
	const shirtV = `<path d="M556 296 L600 ${vBottom - 10} L644 296 Z" fill="#F4F2EC"/>`;
	const neckwear = satin
		? `<path d="M572 318 L600 332 L628 318 L628 346 L600 334 L572 346 Z" fill="#0B0B0D"/>`
		: `<path d="M590 320 L610 320 L616 ${vBottom - 40} L600 ${vBottom - 14} L584 ${vBottom - 40} Z" fill="${shade(s.accent ?? "#6E1F2A", -0.1)}"/>`;
	const button = (x: number, y: number) =>
		`<circle cx="${x}" cy="${y}" r="13" fill="${dark}"/><circle cx="${x}" cy="${y}" r="13" fill="none" stroke="${shade(dark, 0.3)}" stroke-width="2"/>`;
	const buttons = db
		? [button(552, 720), button(648, 720), button(552, 820), button(648, 820), button(552, 620), button(648, 620)].join("")
		: kind === "dinner-jacket" || kind === "tuxedo"
			? button(600, vBottom + 30)
			: button(600, vBottom + 30) + button(600, vBottom + 130);
	const pockets = `<rect x="402" y="930" width="150" height="30" rx="3" fill="${shade(s.base, -0.08)}" stroke="${stitch}" stroke-width="2"/><rect x="648" y="930" width="150" height="30" rx="3" fill="${shade(s.base, -0.08)}" stroke="${stitch}" stroke-width="2"/><rect x="664" y="560" width="96" height="14" rx="2" fill="${shade(s.base, -0.1)}"/>`;
	return {
		body: [...jacketOutline.sleeves, jacketOutline.body],
		details: `${shirtV}${neckwear}<path d="${lapelL}" fill="${facing}" stroke="${stitch}" stroke-width="2"/><path d="${lapelR}" fill="${facing}" stroke="${stitch}" stroke-width="2"/><path d="M600 ${vBottom} V1218" stroke="${dark}" stroke-width="3"/>${buttons}${pockets}`,
	};
}

function trousers(s: Swatch): GarmentParts {
	const stitch = contrastLine(s.base, 0.25);
	return {
		body: [`M462 250 L738 250 L772 1400 L642 1400 L602 600 L558 1400 L428 1400 Z`],
		details: `<rect x="462" y="250" width="276" height="44" fill="${shade(s.base, -0.12)}"/><path d="M530 300 L500 1400 M670 300 L700 1400" stroke="${stitch}" stroke-width="2" opacity="0.6"/><path d="M602 294 V600" stroke="${shade(s.base, -0.3)}" stroke-width="3"/>`,
	};
}

function waistcoat(s: Swatch): GarmentParts {
	const dark = shade(s.base, -0.35);
	const buttons = [560, 650, 740, 830, 920].map((y) => `<circle cx="600" cy="${y}" r="11" fill="${dark}"/>`).join("");
	return {
		body: ["M462 296 L556 296 L600 520 L644 296 L738 296 L810 384 L798 1010 L600 1100 L402 1010 L390 384 Z"],
		details: `<path d="M556 296 L600 520 L644 296 Z" fill="#F4F2EC"/>${buttons}<rect x="440" y="780" width="110" height="14" fill="${shade(s.base, -0.12)}"/><rect x="650" y="780" width="110" height="14" fill="${shade(s.base, -0.12)}"/>`,
	};
}

function shirt(s: Swatch): GarmentParts {
	const stitch = contrastLine(s.base, 0.2);
	const buttons = [420, 560, 700, 840, 980]
		.map((y) => `<circle cx="600" cy="${y}" r="8" fill="${shade(s.base, -0.12)}" stroke="${stitch}"/>`)
		.join("");
	return {
		body: [
			"M420 330 Q350 352 340 440 L300 1020 L372 1032 L404 560 Z",
			"M780 330 Q850 352 860 440 L900 1020 L828 1032 L796 560 Z",
			"M530 280 L420 328 L392 420 L382 1220 Q600 1270 818 1220 L808 420 L780 328 L670 280 Z",
		],
		details: `<path d="M530 280 L600 360 L670 280 L640 262 L600 300 L560 262 Z" fill="${shade(s.base, -0.05)}" stroke="${stitch}" stroke-width="3"/><path d="M600 360 V1250" stroke="${stitch}" stroke-width="2"/>${buttons}`,
	};
}

function accessory(kind: GarmentKind, s: Swatch): GarmentParts {
	switch (kind) {
		case "tie":
			return {
				body: ["M562 250 L638 250 L652 330 L626 356 L700 1180 L600 1290 L500 1180 L574 356 L548 330 Z"],
				details: `<path d="M548 330 L652 330" stroke="${shade(s.base, -0.3)}" stroke-width="4"/>`,
			};
		case "bow-tie":
			return {
				body: ["M600 750 L330 560 Q300 750 330 940 Z", "M600 750 L870 560 Q900 750 870 940 Z"],
				details: `<rect x="560" y="680" width="80" height="140" rx="18" fill="${shade(s.base, -0.2)}"/>`,
			};
		case "pocket-square":
			return {
				body: ["M600 300 L1000 750 L600 1200 L200 750 Z"],
				details: `<path d="M600 300 L1000 750 L600 1200 L200 750 Z" fill="none" stroke="${shade(s.base, 0.25)}" stroke-width="6" stroke-dasharray="2 10"/>`,
			};
		case "braces":
		default:
			return {
				body: ["M470 240 L530 240 L640 1260 L580 1260 Z", "M730 240 L670 240 L560 1260 L620 1260 Z"],
				details: [500, 700, 610, 590]
					.map(
						(x, i) =>
							`<rect x="${x - 30}" y="${i < 2 ? 230 : 1250}" width="60" height="44" rx="6" fill="#C9A866" stroke="#7A6233" stroke-width="3"/>`,
					)
					.join(""),
			};
	}
}

function garmentParts(kind: GarmentKind, view: "front" | "back", s: Swatch): GarmentParts[] {
	switch (kind) {
		case "suit":
		case "tuxedo": {
			const legs: GarmentParts = {
				body: ["M440 1180 L760 1180 L776 1480 L650 1480 L604 1260 L560 1480 L424 1480 Z"],
				details:
					kind === "tuxedo"
						? `<path d="M430 1200 L424 1480 M770 1200 L776 1480" stroke="#0B0B0D" stroke-width="8"/>`
						: "",
			};
			return [legs, jacket(kind, view, s)];
		}
		case "trousers":
			return [trousers(s)];
		case "waistcoat":
			return [waistcoat(s)];
		case "shirt":
			return [shirt(s)];
		case "tie":
		case "bow-tie":
		case "pocket-square":
		case "braces":
			return [accessory(kind, s)];
		default:
			return [jacket(kind, view, s)];
	}
}

/** One garment drawn with its cloth, a soft light-to-shadow volume and a floor shadow. */
function garmentSvg(kind: GarmentKind, view: "front" | "back", s: Swatch, idPrefix: string): string {
	const parts = garmentParts(kind, view, s);
	const paths = parts.flatMap((p) => p.body);
	const fill = paths.map((d) => `<path d="${d}" fill="url(#${idPrefix}-cloth)"/>`).join("");
	const volume = paths.map((d) => `<path d="${d}" fill="url(#${idPrefix}-volume)"/>`).join("");
	const outline = paths
		.map((d) => `<path d="${d}" fill="none" stroke="${shade(s.base, -0.4)}" stroke-width="2" opacity="0.6"/>`)
		.join("");
	return `
		<defs>
			${patternDef(`${idPrefix}-cloth`, s)}
			<linearGradient id="${idPrefix}-volume" x1="0" y1="0" x2="1" y2="0">
				<stop offset="0" stop-color="#fff" stop-opacity="0.16"/>
				<stop offset="0.45" stop-color="#fff" stop-opacity="0"/>
				<stop offset="1" stop-color="#000" stop-opacity="0.28"/>
			</linearGradient>
		</defs>
		<ellipse cx="600" cy="1440" rx="330" ry="28" fill="#000" opacity="0.12"/>
		${fill}${volume}${parts.map((p) => p.details).join("")}${outline}`;
}

// ---------- full images ----------

const W = 1200;
const H = 1500;

function productSvg(kind: GarmentKind, view: ImageView, s: Swatch): string {
	if (view === "detail") {
		const button = `<circle cx="820" cy="760" r="70" fill="url(#horn)"/><g fill="#1a1410" opacity="0.7"><circle cx="800" cy="740" r="9"/><circle cx="840" cy="740" r="9"/><circle cx="800" cy="780" r="9"/><circle cx="840" cy="780" r="9"/></g>`;
		const accessoryKind = ["tie", "bow-tie", "pocket-square", "braces"].includes(kind);
		return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
			<defs>${patternDef("detail-cloth", s, 4)}
				<radialGradient id="horn" cx="0.4" cy="0.35"><stop offset="0" stop-color="#8a6b4c"/><stop offset="1" stop-color="#3b2a1c"/></radialGradient>
				<radialGradient id="vignette" cx="0.5" cy="0.5" r="0.75"><stop offset="0.55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.35"/></radialGradient>
			</defs>
			<rect width="${W}" height="${H}" fill="url(#detail-cloth)"/>
			<path d="M0 520 Q600 470 1200 560" fill="none" stroke="${contrastLine(s.base, 0.35)}" stroke-width="5" stroke-dasharray="18 12"/>
			${accessoryKind ? "" : button}
			<rect width="${W}" height="${H}" fill="url(#vignette)"/>
		</svg>`;
	}
	const lifestyle = view === "lifestyle";
	const wall = lifestyle ? (isLight(s.base) ? "#2B2925" : "#D8CFBF") : "#EFE8DC";
	const wall2 = lifestyle ? (isLight(s.base) ? "#1E1C1A" : "#C9BFAD") : "#E5DCCB";
	const garment = garmentSvg(kind, view === "back" ? "back" : "front", s, "g");
	const hanger = lifestyle
		? `<path d="M600 150 q0 -40 30 -40 q28 0 28 28" fill="none" stroke="#8a7a5c" stroke-width="8"/><path d="M600 150 L380 300 L820 300 Z" fill="none" stroke="#8a7a5c" stroke-width="10"/>`
		: "";
	return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
		<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${wall}"/><stop offset="1" stop-color="${wall2}"/></linearGradient></defs>
		<rect width="${W}" height="${H}" fill="url(#bg)"/>
		${lifestyle ? `<rect y="1380" width="${W}" height="120" fill="${shade(wall2, -0.15)}"/>` : ""}
		<g ${lifestyle ? 'transform="translate(120 110) scale(0.8)"' : ""}>${hanger}${garment}</g>
	</svg>`;
}

function swatchSvg(s: Swatch, w: number, h: number, overlay?: string): string {
	return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
		<defs>${patternDef("sw", s, 2)}
			<radialGradient id="light" cx="0.3" cy="0.25" r="0.9"><stop offset="0" stop-color="#fff" stop-opacity="0.18"/><stop offset="1" stop-color="#000" stop-opacity="0.25"/></radialGradient>
		</defs>
		<rect width="${w}" height="${h}" fill="url(#sw)"/>
		<rect width="${w}" height="${h}" fill="url(#light)"/>
		${overlay ?? ""}
	</svg>`;
}

function collectionSvg(swatches: Swatch[], kinds: GarmentKind[]): string {
	const w = 1600;
	const h = 900;
	const back = swatches[0]?.base ?? "#2B2925";
	const wall = isLight(back) ? "#2B2925" : "#E5DCCB";
	const garments = kinds
		.slice(0, 3)
		.map((k, i) => {
			const s = swatches[i % swatches.length];
			return `<g transform="translate(${120 + i * 460} 40) scale(0.56)">${garmentSvg(k, "front", s, `c${i}`)}</g>`;
		})
		.join("");
	return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
		<rect width="${w}" height="${h}" fill="${wall}"/>
		<rect y="${h - 70}" width="${w}" height="70" fill="${shade(wall, -0.12)}"/>
		${garments}
	</svg>`;
}

// ---------- rendering ----------

async function render(svg: string, relativePath: string, width: number, height: number, force: boolean): Promise<RenderedImage> {
	const url = `${ROOT}/${relativePath}`;
	const png = sharp(Buffer.from(svg), { density: 72 });
	const exists = !force && (await storage.exists(url));
	if (!exists) {
		const webp = await png.clone().webp({ quality: 80 }).toBuffer();
		await storage.save(webp, url);
	}
	const blur = await png.clone().resize(16).webp({ quality: 40 }).toBuffer();
	return { url, width, height, blurDataUrl: `data:image/webp;base64,${blur.toString("base64")}` };
}

/** Path the image would have, without rendering it (used when SEED_IMAGES is off, e.g. in API tests). */
export const plannedImage = (relativePath: string, width: number, height: number): RenderedImage => ({
	url: `${ROOT}/${relativePath}`,
	width,
	height,
	blurDataUrl: "",
});

export interface ImageJob {
	path: string;
	width: number;
	height: number;
	svg: () => string;
}

export const productImageJob = (slug: string, index: number, kind: GarmentKind, view: ImageView, s: Swatch): ImageJob => ({
	path: `products/${slug}/${index + 1}-${view}.webp`,
	width: W,
	height: H,
	svg: () => productSvg(kind, view, s),
});

export const swatchJob = (slug: string, s: Swatch): ImageJob => ({
	path: `fabrics/${slug}.webp`,
	width: 800,
	height: 800,
	svg: () => swatchSvg(s, 800, 800),
});

export const journalCoverJob = (slug: string, s: Swatch): ImageJob => ({
	path: `journal/${slug}.webp`,
	width: 1600,
	height: 1000,
	svg: () =>
		swatchSvg(
			s,
			1600,
			1000,
			`<rect width="1600" height="1000" fill="url(#fade)"/><defs><linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0.5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.45"/></linearGradient></defs>`,
		),
});

export const collectionHeroJob = (slug: string, swatches: Swatch[], kinds: GarmentKind[]): ImageJob => ({
	path: `collections/${slug}.webp`,
	width: 1600,
	height: 900,
	svg: () => collectionSvg(swatches, kinds),
});

/**
 * Renders the jobs (four at a time) or, when `enabled` is false, only returns where they would be.
 * Files already on disk are reused unless `force` is set.
 */
export async function renderJobs(jobs: ImageJob[], enabled: boolean, force = false): Promise<RenderedImage[]> {
	if (!enabled) return jobs.map((j) => plannedImage(j.path, j.width, j.height));
	const results: RenderedImage[] = new Array(jobs.length);
	let next = 0;
	const worker = async () => {
		while (next < jobs.length) {
			const i = next++;
			const job = jobs[i];
			results[i] = await render(job.svg(), job.path, job.width, job.height, force);
		}
	};
	await Promise.all(Array.from({ length: 4 }, worker));
	return results;
}

export const swatchFor = (fabric: FabricDef | null, colourHex?: string): Swatch => ({
	weave: fabric?.weave ?? "plain",
	base: colourHex ?? fabric?.colorHex ?? "#6F7277",
	accent: fabric?.accentHex,
});
