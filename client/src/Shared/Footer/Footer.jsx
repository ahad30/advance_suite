import { Link } from "react-router-dom";
import Badge from "@/components/Badge/Badge";
import { FOOTER_COLUMNS, LEGAL_LINKS, SOCIAL_LINKS } from "@/utils/navigation";

//? milestone (f) replaces this with the payment methods whose adapter reports itself enabled
const PAYMENT_BADGES = ["Cash on delivery"];

/** Site footer: link columns, social profiles (when configured), accepted payments, legal links. */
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
						Jackets, suits and made-to-measure tailoring, cut from cloth chosen for how it wears.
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
					<nav key={col.title} aria-label={col.title} className="md:col-span-2">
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
				<div className="md:col-span-2">
					<h2 className="eyebrow mb-5">We accept</h2>
					<ul className="flex flex-wrap gap-2">
						{PAYMENT_BADGES.map((p) => (
							<li key={p}>
								<Badge>{p}</Badge>
							</li>
						))}
					</ul>
				</div>
			</div>
			<div className="border-t border-line">
				<div className="container-page flex flex-col gap-4 py-6 text-xs text-ink-muted sm:flex-row sm:items-center sm:justify-between">
					<p>© {year} Advance Suite</p>
					<nav aria-label="Legal">
						<ul className="flex gap-6">
							{LEGAL_LINKS.map((l) => (
								<li key={l.to}>
									<Link to={l.to} className="link-underline">
										{l.label}
									</Link>
								</li>
							))}
						</ul>
					</nav>
				</div>
			</div>
		</footer>
	);
}
