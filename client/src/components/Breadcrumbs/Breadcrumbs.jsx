import { Link } from "react-router-dom";
import { cn } from "@/utils/helpers";

/** @typedef {{ label: string, to?: string }} Crumb The last crumb is the current page and has no link */

/** "Home / Shop / Solids", with the current page marked for screen readers. @param {{ items: Crumb[], className?: string }} props */
export default function Breadcrumbs({ items, className }) {
	return (
		<nav aria-label="Breadcrumb" className={cn("text-xs text-ink-muted", className)}>
			<ol className="flex flex-wrap items-center gap-2">
				{items.map((c, i) => {
					const last = i === items.length - 1;
					return (
						<li key={`${c.label}-${i}`} className="flex items-center gap-2">
							{last || !c.to ? (
								<span aria-current={last ? "page" : undefined} className={last ? "text-ink" : undefined}>
									{c.label}
								</span>
							) : (
								<Link to={c.to} className="link-underline hover:text-ink">
									{c.label}
								</Link>
							)}
							{!last && <span aria-hidden="true">/</span>}
						</li>
					);
				})}
			</ol>
		</nav>
	);
}
