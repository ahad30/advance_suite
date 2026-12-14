import { Link } from "react-router-dom";
import { FOOTER_COLUMNS, SOCIAL_LINKS } from "@/utils/navigation";

/** Site footer: link columns, social profiles (when configured) and the prototype statement. */
export default function Footer() {
	const year = new Date().getFullYear();
	return (
		<footer className="mt-auto border-t border-line bg-surface" data-testid="site-footer">
			<div className="container-page grid gap-12 py-16 md:grid-cols-12 md:py-20">
				<div className="md:col-span-4">
					<Link to="/" className="font-display text-3xl font-medium">
						Advance Suite
					</Link>
					<p className="mt-4 max-w-xs text-sm text-ink-muted">
						Wholesale and private-label tailoring for retailers, uniform programmes and events, with a ready-to-wear
						line alongside.
					</p>
					{SOCIAL_LINKS.length > 0 && (
						<ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2" aria-label="Social media">
							{SOCIAL_LINKS.map((s) => (
								<li key={s.label}>
									<a href={s.href} target="_blank" rel="noopener noreferrer" className="link-underline text-sm">
										{s.label}
										<span className="sr-only"> (opens in a new tab)</span>
									</a>
								</li>
							))}
						</ul>
					)}
				</div>
				{FOOTER_COLUMNS.map((col) => (
					<nav key={col.title} aria-label={col.title} className="md:col-span-2 md:last:col-span-4">
						<h2 className="eyebrow mb-5">{col.title}</h2>
						<ul className="flex flex-col gap-3">
							{col.links.map((l) => (
								<li key={l.to}>
									<Link to={l.to} className="link-underline text-sm">
										{l.label}
									</Link>
								</li>
							))}
						</ul>
					</nav>
				))}
			</div>
			<div className="border-t border-line">
				<div className="container-page flex flex-col gap-4 py-6 text-xs text-ink-muted sm:flex-row sm:items-center sm:justify-between">
					<p>© {year} Advance Suite</p>
					<p>An independent SaihanLabs demonstration prototype. Products, prices and records are fictional.</p>
				</div>
			</div>
		</footer>
	);
}
