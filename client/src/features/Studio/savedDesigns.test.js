import { describe, expect, it } from "vitest";
import { DEFAULT_CONFIG } from "@/utils/studioConfig";
import { MAX_SAVED_DESIGNS, reviveDesign, withDesign } from "./savedDesigns";

describe("savedDesigns", () => {
	it("re-checks a stored design like a shared link", () => {
		const d = reviveDesign({
			id: "1",
			name: "Mine",
			config: { lapel: "huge", breasted: "double", buttons: 1, monogram: "ab1" },
			privateLabel: { enabled: "yes", brand: "<b>Brand</b>" },
		});
		expect(d.config).toMatchObject({ lapel: "notch", breasted: "double", buttons: 6, monogram: "AB" });
		expect(d.privateLabel).toMatchObject({ enabled: false, brand: "bBrandb" });
	});

	it("rejects entries that are not designs", () => {
		expect(reviveDesign(null)).toBeNull();
		expect(reviveDesign({ name: "no id" })).toBeNull();
	});

	it("keeps the newest designs first, up to the limit", () => {
		const make = (i) => ({ id: String(i), name: `D${i}`, config: DEFAULT_CONFIG, privateLabel: {}, savedAt: i });
		let list = [];
		for (let i = 0; i < MAX_SAVED_DESIGNS + 3; i++) list = withDesign(list, make(i));
		expect(list).toHaveLength(MAX_SAVED_DESIGNS);
		expect(list[0].id).toBe(String(MAX_SAVED_DESIGNS + 2));
		expect(withDesign(list, make(5)).filter((d) => d.id === "5")).toHaveLength(1);
	});
});
