import { describe, expect, it } from "vitest";
import {
	applyChoice,
	cleanBrand,
	cleanMonogram,
	DEFAULT_CONFIG,
	parseStudioParams,
	styleText,
	summaryRows,
	toStudioParams,
} from "./studioConfig";

const parse = (query) => parseStudioParams(new URLSearchParams(query));

describe("studioConfig", () => {
	it("round-trips a configuration through a shared link", () => {
		const config = {
			...DEFAULT_CONFIG,
			fabric: "slate-windowpane",
			lapel: "peak",
			breasted: "double",
			buttons: 6,
			lining: "paisley-navy",
			view: "inside",
		};
		expect(parse(toStudioParams(config).toString())).toEqual({ config: { ...config, monogram: "" }, invalid: [] });
	});

	it("never puts a monogram or brand name into a link", () => {
		const query = toStudioParams({ ...DEFAULT_CONFIG, monogram: "ABC" }).toString();
		expect(query).not.toMatch(/monogram|ABC|brand/);
	});

	it("resets each invalid part of a link to the default and reports it", () => {
		const { config, invalid } = parse("lapel=wide&fit=baggy&fabric=../../etc&view=<script>&lining=navy");
		expect(invalid).toEqual(["fabric", "lapel", "fit", "view"]);
		expect(config).toMatchObject({ lapel: "notch", fit: "modern", fabric: "navy-twill", view: "front", lining: "navy" });
	});

	it("rejects a button count the front does not allow", () => {
		expect(parse("breasted=double&buttons=2")).toEqual({
			config: expect.objectContaining({ breasted: "double", buttons: 6 }),
			invalid: ["buttons"],
		});
		expect(parse("buttons=9e9").invalid).toEqual(["buttons"]);
		expect(parse("breasted=double").config.buttons).toBe(4);
		expect(parse("").invalid).toEqual([]);
	});

	it("keeps a configuration valid after one choice changes", () => {
		expect(applyChoice(DEFAULT_CONFIG, { breasted: "double" }).buttons).toBe(6);
		expect(applyChoice({ ...DEFAULT_CONFIG, breasted: "double", buttons: 4 }, { breasted: "single" }).buttons).toBe(2);
		expect(applyChoice(DEFAULT_CONFIG, { monogram: "a.b-c d" }).monogram).toBe("ABC");
	});

	it("cleans monograms and brand names", () => {
		expect(cleanMonogram("j.d.s.x")).toBe("JDS");
		expect(cleanBrand("Hudson & Pine <b>Co</b>")).toBe("Hudson & Pine bCob");
		expect(cleanBrand("x".repeat(40))).toHaveLength(24);
	});

	it("describes the design in words", () => {
		expect(styleText({ ...DEFAULT_CONFIG, breasted: "double", buttons: 6, lapel: "peak" })).toBe(
			"Two-piece suit, double-breasted 6×3, peak lapel, modern fit, flap pockets",
		);
		const rows = summaryRows(
			DEFAULT_CONFIG,
			{ name: "Navy Twill" },
			{ enabled: true, brand: "", labelStyle: "woven-navy", placement: "neck", packaging: "gift-box" },
		);
		expect(rows.find((r) => r.key === "brand")?.value).toBe("Brand name to follow");
		expect(rows.find((r) => r.key === "fabric")?.value).toBe("Navy Twill");
	});
});
