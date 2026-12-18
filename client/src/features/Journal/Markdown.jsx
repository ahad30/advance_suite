import { parseMarkdown } from "./parseMarkdown";

/** @param {{ inline: import("./parseMarkdown").Inline[] }} props */
function Inline({ inline }) {
	return inline.map((run, i) =>
		run.type === "strong" ? (
			<strong key={i} className="font-semibold text-ink">
				{run.text}
			</strong>
		) : run.type === "em" ? (
			<em key={i}>{run.text}</em>
		) : (
			<span key={i}>{run.text}</span>
		),
	);
}

/**
 * A journal post's body. Rendered as React elements from a parsed subset of Markdown; no HTML string reaches the page.
 * @param {{ source: string, className?: string }} props
 */
export default function Markdown({ source, className }) {
	return (
		<div className={className}>
			{parseMarkdown(source).map((block, i) => {
				if (block.type === "h2")
					return (
						<h2 key={i} className="mt-12 font-display text-3xl font-medium leading-tight first:mt-0">
							<Inline inline={block.inline} />
						</h2>
					);
				if (block.type === "h3")
					return (
						<h3 key={i} className="mt-8 font-display text-2xl font-medium">
							<Inline inline={block.inline} />
						</h3>
					);
				if (block.type === "ol" || block.type === "ul") {
					const List = block.type;
					return (
						<List
							key={i}
							className={`mt-5 space-y-3 pl-6 ${block.type === "ol" ? "list-decimal" : "list-disc"} marker:text-brass`}
						>
							{block.items.map((item, j) => (
								<li key={j} className="pl-1">
									<Inline inline={item} />
								</li>
							))}
						</List>
					);
				}
				return (
					<p key={i} className="mt-5 first:mt-0">
						<Inline inline={block.inline} />
					</p>
				);
			})}
		</div>
	);
}
