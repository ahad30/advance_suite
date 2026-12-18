/**
 * @typedef {{ type: "text" | "strong" | "em", text: string }} Inline
 * @typedef {{ type: "h2" | "h3" | "p", inline: Inline[] } | { type: "ol" | "ul", items: Inline[][] }} Block
 */

const LIST = { ol: /^\d+\.\s+/, ul: /^[-*]\s+/ };

/**
 * Splits **bold** and *italic* runs out of a line. Everything else stays plain text, so stored HTML is shown as text
 * and never parsed.
 * @param {string} line
 * @returns {Inline[]}
 */
export function parseInline(line) {
	/** @type {Inline[]} */
	const out = [];
	const re = /\*\*(.+?)\*\*|\*(.+?)\*/g;
	let last = 0;
	for (let m = re.exec(line); m; m = re.exec(line)) {
		if (m.index > last) out.push({ type: "text", text: line.slice(last, m.index) });
		out.push(m[1] !== undefined ? { type: "strong", text: m[1] } : { type: "em", text: m[2] });
		last = re.lastIndex;
	}
	if (last < line.length) out.push({ type: "text", text: line.slice(last) });
	return out;
}

/**
 * The small Markdown subset journal posts use: ## and ### headings, paragraphs, numbered and bulleted lists.
 * @param {string} source
 * @returns {Block[]}
 */
export function parseMarkdown(source) {
	/** @type {Block[]} */
	const blocks = [];
	for (const chunk of source.replace(/\r\n?/g, "\n").split(/\n{2,}/)) {
		const lines = chunk
			.split("\n")
			.map((l) => l.trim())
			.filter(Boolean);
		if (lines.length === 0) continue;
		const heading = /^(#{2,3})\s+(.*)$/.exec(lines[0]);
		if (heading && lines.length === 1) {
			blocks.push({ type: heading[1].length === 2 ? "h2" : "h3", inline: parseInline(heading[2]) });
			continue;
		}
		const kind = /** @type {("ol" | "ul")[]} */ (["ol", "ul"]).find((k) => lines.every((l) => LIST[k].test(l)));
		if (kind) {
			blocks.push({ type: kind, items: lines.map((l) => parseInline(l.replace(LIST[kind], ""))) });
			continue;
		}
		blocks.push({ type: "p", inline: parseInline(lines.join(" ")) });
	}
	return blocks;
}
