import Breadcrumbs from "@/components/Breadcrumbs/Breadcrumbs";
import { cn } from "@/utils/helpers";

/**
 * The opening block of an inner page: breadcrumbs, eyebrow, the page's h1 and an introduction.
 * @param {{ title: string, eyebrow?: string, intro?: import("react").ReactNode, crumbs?: import("@/components/Breadcrumbs/Breadcrumbs").Crumb[], children?: import("react").ReactNode, className?: string }} props
 */
export default function PageHeader({ title, eyebrow, intro, crumbs, children, className }) {
	return (
		<header className={cn("border-b border-line bg-surface", className)}>
			<div className="container-page py-10 md:py-14">
				{crumbs && <Breadcrumbs items={[{ label: "Home", to: "/" }, ...crumbs]} />}
				{eyebrow && <p className="eyebrow mt-8">{eyebrow}</p>}
				<h1 className={cn("max-w-3xl font-display text-display-sm font-medium text-balance", eyebrow ? "mt-3" : "mt-8")}>
					{title}
				</h1>
				{intro && <p className="mt-5 max-w-2xl text-base text-ink-muted md:text-lg">{intro}</p>}
				{children}
			</div>
		</header>
	);
}
