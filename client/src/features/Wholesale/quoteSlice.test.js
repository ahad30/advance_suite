import { describe, expect, it } from "vitest";
import quoteSlice, { addLine, hasContent, newDraft, setLineSizes, startNewDraft, submitted, toggleSample } from "./quoteSlice";

const reduce = (actions, state = quoteSlice.reducer(undefined, { type: "init" })) => actions.reduce(quoteSlice.reducer, state);

describe("quoteSlice", () => {
	it("starts empty with a request key", () => {
		const draft = newDraft();
		expect(draft.idempotencyKey).toMatch(/^[0-9a-f-]{36}$/);
		expect(hasContent(draft)).toBe(false);
	});

	it("drops zero quantities and toggles samples", () => {
		let state = reduce([
			addLine({ id: "a", categorySlug: "suits", source: "manual" }),
			toggleSample("navy-twill"),
			toggleSample("sand-linen"),
			toggleSample("navy-twill"),
		]);
		state = reduce([setLineSizes({ id: "a", sizes: { "40R": 20, "42R": 0 } })], state);
		expect(state.draft.lines[0].sizes).toEqual({ "40R": 20 });
		expect(state.draft.samples).toEqual(["sand-linen"]);
		expect(hasContent(state.draft)).toBe(true);
	});

	it("gives the next request a new key once one is stored, and every demo run a fresh key", () => {
		const first = reduce([addLine({ categorySlug: "suits", source: "manual" })]);
		const key = first.draft.idempotencyKey;
		const after = reduce([submitted({ reference: "AS-Q-2612-0001" })], first);
		expect(after.receipt?.reference).toBe("AS-Q-2612-0001");
		expect(after.draft.idempotencyKey).not.toBe(key);
		expect(after.draft.lines).toEqual([]);
		const a = reduce([startNewDraft({ isDemo: true })]);
		const b = reduce([startNewDraft({ isDemo: true })]);
		expect(a.draft.isDemo).toBe(true);
		expect(a.draft.idempotencyKey).not.toBe(b.draft.idempotencyKey);
	});
});
