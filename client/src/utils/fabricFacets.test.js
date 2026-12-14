import { describe, expect, it } from "vitest";
import { colourFamily, fibresOf, filterFabrics, readFabricFilters, suitabilityOf } from "./fabricFacets";

const cloth = (o) => ({
	slug: "x",
	name: "X",
	weave: "Twill",
	weightGsm: 260,
	season: "Year-round",
	colorHex: "#1F2A44",
	composition: "100% wool",
	...o,
});

describe("fabricFacets", () => {
	it("sorts colours into families", () => {
		expect(colourFamily("#1F2A44")).toBe("navy");
		expect(colourFamily("#3A3B3E")).toBe("grey");
		expect(colourFamily("#141414")).toBe("black");
		expect(colourFamily("#5E6340")).toBe("green");
		expect(colourFamily("#6E1F2A")).toBe("red");
		expect(colourFamily("#CBB894")).toBe("brown");
		expect(colourFamily("#F4F2EC")).toBe("light");
	});

	it("reads fibres from a composition", () => {
		expect(fibresOf("100% wool, Super 110s")).toEqual(["wool"]);
		expect(fibresOf("70% wool, 30% alpaca")).toEqual(["wool", "alpaca", "blend"]);
		expect(fibresOf("100% cotton velvet, satin facings in silk")).toEqual(["cotton"]);
	});

	it("suggests garments and keeps shirting out of the Suit Studio", () => {
		expect(suitabilityOf(cloth({ weave: "Poplin", weightGsm: 110 }))).toEqual({
			studio: false,
			categories: [{ slug: "shirts", label: "Shirts" }],
		});
		expect(suitabilityOf(cloth({ weave: "Glen check" })).studio).toBe(true);
		expect(suitabilityOf(cloth({ weave: "Silk twill" })).studio).toBe(false);
	});

	it("ignores filter values that are not known options", () => {
		const params = new URLSearchParams("season=Summer&colour=navy&fibre=<x>&saved=1");
		expect(readFabricFilters(params, ["Year-round"])).toEqual({ season: null, colour: "navy", fibre: null, saved: true });
	});

	it("applies every active filter together", () => {
		const list = [
			cloth({ slug: "a" }),
			cloth({ slug: "b", colorHex: "#3A3B3E" }),
			cloth({ slug: "c", composition: "100% linen" }),
		];
		const filters = { season: null, colour: "navy", fibre: "wool", saved: false };
		expect(filterFabrics(list, filters, []).map((f) => f.slug)).toEqual(["a"]);
		expect(filterFabrics(list, { ...filters, colour: null, fibre: null, saved: true }, ["c"]).map((f) => f.slug)).toEqual([
			"c",
		]);
	});
});
