import { ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "@/utils/helpers";
import { pageWindow } from "./pageWindow";

/**
 * @typedef {object} PaginatorProps
 * @property {number} page
 * @property {number} totalPages
 * @property {(page: number) => string} hrefFor Builds the link for a page, so every page has a real, shareable URL
 * @property {string} [className]
 */

const cell = "inline-flex size-11 items-center justify-center text-sm transition-colors duration-150";

/** Page links with previous/next; hidden when there is only one page. @param {PaginatorProps} props */
export default function Paginator({ page, totalPages, hrefFor, className }) {
	if (totalPages <= 1) return null;
	const edge = (target, label, Icon) =>
		target < 1 || target > totalPages ? (
			<span className={cn(cell, "text-line")} aria-hidden="true">
				<Icon className="size-4" />
			</span>
		) : (
			<Link to={hrefFor(target)} aria-label={label} className={cn(cell, "hover:bg-surface-2")}>
				<Icon aria-hidden="true" className="size-4" />
			</Link>
		);

	return (
		<nav aria-label="Pagination" className={cn("flex items-center justify-center gap-1", className)}>
			{edge(page - 1, "Previous page", ChevronLeft)}
			<ul className="flex items-center gap-1">
				{pageWindow(page, totalPages).map((p, i) =>
					p === "gap" ? (
						<li key={`gap-${i}`} aria-hidden="true" className={cn(cell, "text-ink-muted")}>
							…
						</li>
					) : (
						<li key={p}>
							<Link
								to={hrefFor(p)}
								aria-current={p === page ? "page" : undefined}
								aria-label={`Page ${p}`}
								className={cn(cell, p === page ? "bg-ink text-bg" : "hover:bg-surface-2")}
								data-testid={`paginator-page-${p}`}
							>
								{p}
							</Link>
						</li>
					),
				)}
			</ul>
			{edge(page + 1, "Next page", ChevronRight)}
		</nav>
	);
}
