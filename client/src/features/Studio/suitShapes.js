//* Geometry for the Suit Studio illustration, on a 600 × 820 canvas centred on x = 300. Pure functions, so the shapes
//* each choice produces can be unit-tested without rendering.

export const CANVAS = { width: 600, height: 820 };
const X = 300;

/** Half-widths and lengths per fit: slim is suppressed at the waist with a narrow leg, classic is straighter and fuller. */
export const FIT_PROPORTIONS = {
	slim: { shoulder: 128, chest: 114, waist: 98, hip: 110, length: 506, legTop: 98, legHem: 32 },
	modern: { shoulder: 134, chest: 122, waist: 110, hip: 119, length: 514, legTop: 104, legHem: 38 },
	classic: { shoulder: 142, chest: 133, waist: 127, hip: 132, length: 524, legTop: 113, legHem: 46 },
};

const NECK = { x: 36, y: 104 };
const SHOULDER_Y = 146;
const ARMPIT_Y = 270;
const WAIST_Y = 372;

const n = (v) => Math.round(v * 10) / 10;
const pt = (x, y) => `${n(x)} ${n(y)}`;

/** Where the lapels meet (the button stance), by front and button count. */
export function stanceY(breasted, buttons) {
	if (breasted === "double") return buttons === 4 ? 392 : 384;
	return { 1: 394, 2: 372, 3: 350 }[buttons] ?? 372;
}

/**
 * Button centres: single-breasted on the centre line, double-breasted in two columns, the top row of six set wider.
 * @returns {{ x: number, y: number }[]}
 */
export function buttonPositions(breasted, buttons) {
	const s = stanceY(breasted, buttons);
	if (breasted === "double") {
		const rows = buttons === 4 ? [s + 10, s + 66] : [s - 50, s + 10, s + 66];
		return rows.flatMap((y, i) => {
			const dx = buttons === 6 && i === 0 ? 52 : 40;
			return [
				{ x: X - dx, y },
				{ x: X + dx, y },
			];
		});
	}
	const ys = { 1: [s + 10], 2: [s + 10, s + 64], 3: [s - 44, s + 10, s + 62] }[buttons] ?? [s + 10, s + 64];
	return ys.map((y) => ({ x: X, y }));
}

/** The jacket outline. Single-breasted fronts curve away below the last button; double-breasted hems are straight. */
export function jacketPath(fit, breasted, buttons) {
	const p = FIT_PROPORTIONS[fit] ?? FIT_PROPORTIONS.modern;
	const hem = p.length;
	const side = (dir) => {
		const x = (dx) => X + dir * dx;
		return {
			shoulder: [
				`C ${pt(x(NECK.x + 30), 110)} ${pt(x(p.shoulder - 22), 128)} ${pt(x(p.shoulder), SHOULDER_Y)}`,
				`C ${pt(x(p.shoulder + 4), 196)} ${pt(x(p.chest + 6), 236)} ${pt(x(p.chest), ARMPIT_Y)}`,
				`C ${pt(x(p.chest - 4), 318)} ${pt(x(p.waist), 346)} ${pt(x(p.waist), WAIST_Y)}`,
				`C ${pt(x(p.waist), 420)} ${pt(x(p.hip), hem - 60)} ${pt(x(p.hip), hem)}`,
			],
		};
	};
	const left = side(-1).shoulder;
	const reverse = (dir) => {
		const x = (dx) => X + dir * dx;
		return [
			`C ${pt(x(p.hip), hem - 60)} ${pt(x(p.waist), 420)} ${pt(x(p.waist), WAIST_Y)}`,
			`C ${pt(x(p.waist), 346)} ${pt(x(p.chest - 4), 318)} ${pt(x(p.chest), ARMPIT_Y)}`,
			`C ${pt(x(p.chest + 6), 236)} ${pt(x(p.shoulder + 4), 196)} ${pt(x(p.shoulder), SHOULDER_Y)}`,
			`C ${pt(x(p.shoulder - 22), 128)} ${pt(x(NECK.x + 30), 110)} ${pt(x(NECK.x), NECK.y)}`,
		];
	};
	let front;
	if (breasted === "double") front = [`L ${pt(X + p.hip, hem)}`];
	else {
		const last = Math.max(...buttonPositions("single", buttons).map((b) => b.y));
		front = [
			`L ${pt(X - 74, hem)}`,
			`C ${pt(X - 34, hem - 6)} ${pt(X - 6, last + 54)} ${pt(X, last + 16)}`,
			`C ${pt(X + 6, last + 54)} ${pt(X + 34, hem - 6)} ${pt(X + 74, hem)}`,
			`L ${pt(X + p.hip, hem)}`,
		];
	}
	return [
		`M ${pt(X - NECK.x, NECK.y)}`,
		...left,
		...front,
		...reverse(1),
		`Q ${pt(X, 94)} ${pt(X - NECK.x, NECK.y)}`,
		"Z",
	].join(" ");
}

/** One sleeve (left when dir = -1), hanging slightly forward of the side seam. */
export function sleevePath(fit, dir) {
	const p = FIT_PROPORTIONS[fit] ?? FIT_PROPORTIONS.modern;
	const x = (dx) => X + dir * dx;
	const cuffY = 560 + (p.length - 514) * 0.4;
	return [
		`M ${pt(x(p.shoulder), SHOULDER_Y)}`,
		`C ${pt(x(p.shoulder + 14), 236)} ${pt(x(p.shoulder + 20), 400)} ${pt(x(p.shoulder + 22), cuffY)}`,
		`L ${pt(x(p.shoulder - 36), cuffY + 6)}`,
		`C ${pt(x(p.shoulder - 38), 448)} ${pt(x(p.chest - 14), 336)} ${pt(x(p.chest - 6), ARMPIT_Y + 4)}`,
		`C ${pt(x(p.chest - 2), 220)} ${pt(x(p.shoulder - 8), 172)} ${pt(x(p.shoulder), SHOULDER_Y)}`,
		"Z",
	].join(" ");
}

/** Four kissing cuff buttons along the sleeve's outer edge. */
export function cuffButtons(fit, dir) {
	const p = FIT_PROPORTIONS[fit] ?? FIT_PROPORTIONS.modern;
	const cuffY = 560 + (p.length - 514) * 0.4;
	return [0, 1, 2, 3].map((i) => ({ x: X + dir * (p.shoulder + 10 - i * 1.2), y: cuffY - 16 - i * 9 }));
}

/** One trouser leg (left when dir = -1), from under the jacket to the hem. */
export function legPath(fit, dir) {
	const p = FIT_PROPORTIONS[fit] ?? FIT_PROPORTIONS.modern;
	const x = (dx) => X + dir * dx;
	const centre = p.legTop / 2 + 6;
	const top = p.length - 90;
	return [
		`M ${pt(x(2), top)}`,
		`L ${pt(x(p.legTop), top)}`,
		`C ${pt(x(p.legTop + 2), 640)} ${pt(x(centre + p.legHem + 4), 720)} ${pt(x(centre + p.legHem), 800)}`,
		`L ${pt(x(centre - p.legHem), 804)}`,
		`C ${pt(x(centre - p.legHem + 2), 720)} ${pt(x(8), 660)} ${pt(x(5), 604)}`,
		"Z",
	].join(" ");
}

export const creaseX = (fit, dir) => X + dir * ((FIT_PROPORTIONS[fit] ?? FIT_PROPORTIONS.modern).legTop / 2 + 6);

/**
 * The left lapel (as worn on the viewer's left); the right one is its mirror image.
 * Notch has a step between lapel and collar, peak points upward, shawl is one rounded line.
 */
export function lapelPath(lapel, breasted, buttons) {
	const s = stanceY(breasted, buttons);
	const w = breasted === "double" ? 12 : 0;
	const B = pt(X - 1, s);
	const roll = `C ${pt(X - 30, 170)} ${pt(X - 12, s - 70)} ${B}`;
	const neck = pt(X - NECK.x - 2, NECK.y + 4);
	if (lapel === "shawl") {
		return `M ${B} C ${pt(X - 52 - w, s - 70)} ${pt(X - 102 - w, 262)} ${pt(X - 94 - w, 196)} C ${pt(X - 88, 150)} ${pt(X - 62, 118)} ${neck} ${roll} Z`;
	}
	if (lapel === "peak") {
		return [
			`M ${B}`,
			`C ${pt(X - 46 - w, s - 64)} ${pt(X - 96 - w, 262)} ${pt(X - 116 - w, 176)}`,
			`L ${pt(X - 80 - w, 200)}`,
			`L ${pt(X - 76, 192)}`,
			`C ${pt(X - 66, 160)} ${pt(X - 54, 128)} ${neck}`,
			roll,
			"Z",
		].join(" ");
	}
	return [
		`M ${B}`,
		`C ${pt(X - 42 - w, s - 62)} ${pt(X - 90 - w, 258)} ${pt(X - 102 - w, 206)}`,
		`L ${pt(X - 82 - w, 198)}`,
		`L ${pt(X - 90, 184)}`,
		`C ${pt(X - 72, 160)} ${pt(X - 56, 128)} ${neck}`,
		roll,
		"Z",
	].join(" ");
}

/** The shirt and tie showing in the opening above the stance. */
export function shirtPath(breasted, buttons) {
	const s = stanceY(breasted, buttons);
	return `M ${pt(X - NECK.x, NECK.y)} Q ${pt(X, 96)} ${pt(X + NECK.x, NECK.y)} L ${pt(X + 6, s)} L ${pt(X - 6, s)} Z`;
}

export function tiePath(breasted, buttons) {
	const s = stanceY(breasted, buttons);
	return `M ${pt(X - 9, 118)} L ${pt(X + 9, 118)} L ${pt(X + 6, 134)} L ${pt(X + 13, s - 4)} L ${pt(X - 13, s - 4)} L ${pt(X - 6, 134)} Z`;
}

/** The double-breasted overlap edge, from the stance down to the hem. */
export function overlapEdge(fit, buttons) {
	const p = FIT_PROPORTIONS[fit] ?? FIT_PROPORTIONS.modern;
	const s = stanceY("double", buttons);
	return `M ${pt(X + 2, s)} C ${pt(X + 36, s + 8)} ${pt(X + 56, s + 36)} ${pt(X + 58, s + 72)} L ${pt(X + 58, p.length)}`;
}

/** Hip and breast pocket placement for a fit. */
export function pocketLayout(fit) {
	const p = FIT_PROPORTIONS[fit] ?? FIT_PROPORTIONS.modern;
	const y = p.length - 82;
	const dx = Math.min(80, p.hip - 40);
	return { hipY: y, left: X - dx, right: X + dx, width: 86, breast: { x: X + 64, y: 252 } };
}

export const dartPaths = (fit) => {
	const { hipY } = pocketLayout(fit);
	return [-1, 1].map((dir) => `M ${pt(X + dir * 62, 300)} Q ${pt(X + dir * 60, 360)} ${pt(X + dir * 66, hipY - 6)}`);
};

/** Inside view: the two fronts, each a lining panel with a cloth facing along its inner edge. */
export function insideFrontPanels(fit) {
	const p = FIT_PROPORTIONS[fit] ?? FIT_PROPORTIONS.modern;
	return [-1, 1].map((dir) => {
		const x = (dx) => X + dir * dx;
		const panel = [
			`M ${pt(x(NECK.x), NECK.y)}`,
			`C ${pt(x(NECK.x + 30), 110)} ${pt(x(p.shoulder - 22), 128)} ${pt(x(p.shoulder), SHOULDER_Y)}`,
			`C ${pt(x(p.shoulder + 4), 196)} ${pt(x(p.chest + 6), 236)} ${pt(x(p.chest), ARMPIT_Y)}`,
			`C ${pt(x(p.chest - 4), 318)} ${pt(x(p.waist), 346)} ${pt(x(p.waist), WAIST_Y)}`,
			`C ${pt(x(p.waist), 420)} ${pt(x(p.hip), p.length - 60)} ${pt(x(p.hip), p.length)}`,
			`L ${pt(x(64), p.length)}`,
			`C ${pt(x(66), 420)} ${pt(x(64), 260)} ${pt(x(40), 140)}`,
			"Z",
		].join(" ");
		const facing = [
			`M ${pt(x(40), 140)}`,
			`C ${pt(x(64), 260)} ${pt(x(66), 420)} ${pt(x(64), p.length)}`,
			`L ${pt(x(104), p.length)}`,
			`C ${pt(x(106), 420)} ${pt(x(102), 280)} ${pt(x(86), 160)}`,
			`L ${pt(x(NECK.x + 16), 116)}`,
			"Z",
		].join(" ");
		return { dir, panel, facing, pocket: { x: x(104), y: 250 } };
	});
}
