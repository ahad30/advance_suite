import { describe, expect, it } from "vitest";
import {
	buttonPositions,
	cuffButtons,
	insideFrontPanels,
	jacketPath,
	lapelPath,
	legPath,
	pocketLayout,
	sleevePath,
} from "./suitShapes";

const FITS = ["slim", "modern", "classic"];
const valid = (d) => typeof d === "string" && d.startsWith("M") && !/NaN|undefined/.test(d);

describe("suitShapes", () => {
	it("draws every garment part for every fit without broken numbers", () => {
		for (const fit of FITS) {
			for (const [breasted, buttons] of [
				["single", 1],
				["single", 3],
				["double", 4],
				["double", 6],
			]) {
				expect(valid(jacketPath(fit, breasted, buttons))).toBe(true);
			}
			for (const dir of [-1, 1]) {
				expect(valid(sleevePath(fit, dir))).toBe(true);
				expect(valid(legPath(fit, dir))).toBe(true);
				expect(cuffButtons(fit, dir)).toHaveLength(4);
			}
			expect(insideFrontPanels(fit).every((p) => valid(p.panel) && valid(p.facing))).toBe(true);
		}
	});

	it("changes the silhouette with the fit", () => {
		expect(jacketPath("slim", "single", 2)).not.toBe(jacketPath("classic", "single", 2));
		expect(pocketLayout("slim").left).not.toBe(pocketLayout("classic").left);
	});

	it("draws a different lapel for each style and front", () => {
		const shapes = new Set(["notch", "peak", "shawl"].flatMap((l) => [lapelPath(l, "single", 2), lapelPath(l, "double", 6)]));
		expect(shapes.size).toBe(6);
	});

	it("places one button per count, in mirrored pairs when double-breasted", () => {
		expect(buttonPositions("single", 3)).toHaveLength(3);
		const double = buttonPositions("double", 6);
		expect(double).toHaveLength(6);
		expect(new Set(double.map((b) => b.y)).size).toBe(3);
		for (const b of double) expect(double.some((o) => o.y === b.y && Math.abs(o.x - 300 + (b.x - 300)) < 0.01)).toBe(true);
	});
});
