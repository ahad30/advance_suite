import { describe, expect, it } from "vitest";
import { sizeGuideFor } from "./sizeGuides";

describe("sizeGuideFor", () => {
	it("gives jackets chest and height, in size-chart order", () => {
		const guide = sizeGuideFor(["42L", "36R", "40S"]);
		expect(guide?.title).toBe("Jacket sizes");
		expect(guide?.rows).toEqual([
			["36R", "36", "5′8″ to 6′0″"],
			["40S", "40", "Under 5′8″"],
			["42L", "42", "Over 6′0″"],
		]);
	});

	it("gives trousers a waist guide and shirts a collar guide", () => {
		expect(sizeGuideFor(["30", "32"])?.columns).toEqual(["Size", "Waist (in)"]);
		expect(sizeGuideFor(["15", "15.5"])?.rows).toEqual([
			["15", "15"],
			["15.5", "15.5"],
		]);
	});

	it("has no guide for one-size pieces", () => {
		expect(sizeGuideFor(["OS"])).toBeNull();
	});
});
