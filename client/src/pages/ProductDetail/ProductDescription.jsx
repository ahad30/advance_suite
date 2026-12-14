import { Fragment } from "react";

/** "**Cloth:** wool" → [<strong>Cloth:</strong>, " wool"]; the catalogue only uses bold inside lines. */
function inline(text) {
	return text
		.split(/\*\*(.+?)\*\*/g)
		.map((part, i) => (i % 2 === 1 ? <strong key={i}>{part}</strong> : <Fragment key={i}>{part}</Fragment>));
}

/**
 * Renders the catalogue's small description format: paragraphs, "### " headings and "- " lists. Text only, never HTML.
 * @param {{ text: string }} props
 */
export default function ProductDescription({ text }) {
	const blocks = text
		.split(/\n{2,}/)
		.map((b) => b.trim())
		.filter(Boolean);
	return (
		<div className="flex flex-col gap-4 text-sm leading-relaxed text-ink-muted">
			{blocks.map((block, i) => {
				if (block.startsWith("### ")) {
					return (
						<h3 key={i} className="mt-2 text-sm font-medium text-ink">
							{block.slice(4)}
						</h3>
					);
				}
				const lines = block.split("\n");
				if (lines.every((l) => l.startsWith("- "))) {
					return (
						<ul key={i} className="flex flex-col gap-1.5">
							{lines.map((l) => (
								<li key={l}>{inline(l.slice(2))}</li>
							))}
						</ul>
					);
				}
				return <p key={i}>{inline(block)}</p>;
			})}
		</div>
	);
}
