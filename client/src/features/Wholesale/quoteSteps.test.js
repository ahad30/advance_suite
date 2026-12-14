import { describe, expect, it } from "vitest";
import { newDraft } from "./quoteSlice";
import { draftPieces, draftProblems, readUtm, stepForField, stepFromParam, toInquiryBody } from "./quoteSteps";

const RULES = { minPiecesPerLine: 20, minPiecesPerSize: 2, maxLines: 10, maxSampleFabrics: 6 };
const COMPANY = {
	company: "Fictional Co",
	contactName: "Demo Buyer",
	email: "buyer@fictional.example",
	phone: "",
	businessType: "retailer",
	country: "",
	city: "",
	website: "",
};
const suitLine = (sizes) => ({ id: "l1", categorySlug: "suits", sizes, source: "manual" });

describe("quoteSteps", () => {
	it("finds a step from the link only among the request's own steps", () => {
		expect(stepFromParam("sizes", "quote")).toBe(2);
		expect(stepFromParam("sizes", "samples")).toBeNull();
		expect(stepFromParam("samples", "samples")).toBe(0);
		expect(stepFromParam("nope", "quote")).toBeNull();
	});

	it("lists what blocks sending, keyed by the step that fixes it", () => {
		expect(draftProblems(newDraft(), RULES)).toEqual({
			garments: ["Add at least one garment"],
			company: ["Complete the company details"],
		});
		const draft = { ...newDraft(), company: COMPANY, lines: [suitLine({ "40R": 19, "42R": 1 })] };
		expect(Object.keys(draftProblems(draft, RULES))).toEqual(["sizes"]);
		expect(draftProblems({ ...draft, lines: [suitLine({ "40R": 20 })] }, RULES)).toEqual({});
	});

	it("needs no garments or minimums for a sample-only request", () => {
		const draft = {
			...newDraft(),
			requestType: "samples",
			company: COMPANY,
			samples: ["navy-twill"],
			lines: [suitLine({ "40R": 1 })],
		};
		expect(draftProblems(draft, RULES)).toEqual({});
		expect(draftPieces(draft)).toBe(0);
		const body = toInquiryBody(draft, "/quote");
		expect(body.lines).toEqual([]);
		expect(body.samples).toEqual(["navy-twill"]);
	});

	it("builds the server body without empty fields or zero sizes", () => {
		const draft = {
			...newDraft(),
			company: { ...COMPANY, company: "  Fictional Co  " },
			lines: [suitLine({ "40R": 20, "42R": 0 })],
			options: { ...newDraft().options, utm: { utm_source: "fair" } },
		};
		const body = toInquiryBody(draft, "/quote");
		expect(body).toMatchObject({
			company: "Fictional Co",
			phone: undefined,
			utmSource: "fair",
			idempotencyKey: draft.idempotencyKey,
			isDemo: false,
		});
		expect(body.lines[0].sizes).toEqual({ "40R": 20 });
	});

	it("keeps only well-formed campaign tags", () => {
		expect(readUtm(new URLSearchParams("utm_source=trade fair&utm_medium=<x>&email=a@b.c"))).toEqual({
			utm_source: "trade fair",
		});
	});

	it("maps server field errors to the step that fixes them", () => {
		expect(stepForField("email", "quote")).toBe("company");
		expect(stepForField("lines.0.sizes.38S", "quote")).toBe("sizes");
		expect(stepForField("lines", "quote")).toBe("garments");
		expect(stepForField("samples", "samples")).toBe("samples");
		expect(stepForField("samples", "quote")).toBe("files");
	});
});
