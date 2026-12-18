import { describe, expect, it } from "vitest";
import { parseInline, parseMarkdown } from "./parseMarkdown";

describe("parseMarkdown", () => {
	it("reads headings, paragraphs and both kinds of list", () => {
		const blocks = parseMarkdown("Intro line\nwraps.\n\n## Fused\n\n### Note\n\n1. **One.** first\n2. Two\n\n- a\n- b");
		expect(blocks.map((b) => b.type)).toEqual(["p", "h2", "h3", "ol", "ul"]);
		expect(blocks[0]).toEqual({ type: "p", inline: [{ type: "text", text: "Intro line wraps." }] });
		expect(blocks[3]).toMatchObject({
			items: [
				[
					{ type: "strong", text: "One." },
					{ type: "text", text: " first" },
				],
				[{ type: "text", text: "Two" }],
			],
		});
	});

	it("keeps HTML as plain text", () => {
		const [block] = parseMarkdown('<script>alert("x")</script> <img src=x onerror=alert(1)>');
		expect(block).toEqual({
			type: "p",
			inline: [{ type: "text", text: '<script>alert("x")</script> <img src=x onerror=alert(1)>' }],
		});
	});
});

describe("parseInline", () => {
	it("splits bold and italic runs", () => {
		expect(parseInline("a **b** *c* d")).toEqual([
			{ type: "text", text: "a " },
			{ type: "strong", text: "b" },
			{ type: "text", text: " " },
			{ type: "em", text: "c" },
			{ type: "text", text: " d" },
		]);
	});
});
