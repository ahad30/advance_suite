import { cn } from "@/utils/helpers";

/**
 * @typedef {object} SectionHeadingProps
 * @property {string} title
 * @property {string} [eyebrow] Small uppercase line above the title
 * @property {import("react").ReactNode} [description]
 * @property {import("react").ReactNode} [action] e.g. a "View all" link, aligned right on wide screens
 * @property {"h1" | "h2" | "h3"} [as]
 * @property {"left" | "center"} [align]
 * @property {string} [id] Lets the section use aria-labelledby
 * @property {string} [className]
 */

/** The heading block that opens each home and content section. @param {SectionHeadingProps} props */
export default function SectionHeading({ title, eyebrow, description, action, as: Tag = "h2", align = "left", id, className }) {
	const centered = align === "center";
	return (
		<div
			className={cn(
				"flex flex-col gap-6 md:flex-row md:items-end md:justify-between",
				centered && "items-center text-center md:flex-col md:items-center",
				className,
			)}
		>
			<div className={cn("max-w-2xl", centered && "mx-auto")}>
				{eyebrow && <p className="eyebrow mb-4">{eyebrow}</p>}
				<Tag id={id} className="font-display text-display-sm font-medium text-balance">
					{title}
				</Tag>
				{description && <p className="mt-4 text-base text-ink-muted">{description}</p>}
			</div>
			{action && <div className="shrink-0">{action}</div>}
		</div>
	);
}
