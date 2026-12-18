import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const css = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "index.css"), "utf8");

/** The `--color-*` channels declared in one block of index.css, e.g. ":root {". */
function palette(opening) {
	const block = css.slice(css.indexOf(opening), css.indexOf("}", css.indexOf(opening)));
	return Object.fromEntries(
		[...block.matchAll(/--color-([a-z0-9-]+):\s*(\d+) (\d+) (\d+);/g)].map((m) => [m[1], m.slice(2, 5).map(Number)]),
	);
}

const luminance = (rgb) => {
	const [r, g, b] = rgb.map((c) => {
		const s = c / 255;
		return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
	});
	return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
	const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
	return (hi + 0.05) / (lo + 0.05);
};

describe.each([
	["dark (default)", ":root {"],
	["light", '[data-theme="light"] {'],
])("the %s palette", (_, opening) => {
	const c = palette(opening);

	it("keeps body text at 7:1 or more on every surface", () => {
		for (const surface of ["bg", "surface", "surface-2"]) expect(contrast(c.ink, c[surface])).toBeGreaterThanOrEqual(7);
	});

	it("keeps secondary text, the brass accent and status colours at 4.5:1 or more", () => {
		for (const fg of ["ink-muted", "brass", "sale", "success", "warning", "danger"])
			for (const surface of ["bg", "surface"])
				expect(contrast(c[fg], c[surface]), `${fg} on ${surface}`).toBeGreaterThanOrEqual(4.5);
	});

	it("keeps text on accent buttons and panels readable", () => {
		expect(contrast(c["accent-ink"], c.accent)).toBeGreaterThanOrEqual(4.5);
		expect(contrast(c.bg, c.ink)).toBeGreaterThanOrEqual(7);
	});
});
