import { ArrowLeft } from "lucide-react";
import { Helmet } from "react-helmet-async";
import { Link, NavLink, Outlet, ScrollRestoration } from "react-router-dom";
import OwnerGate from "@/layouts/Owner/OwnerGate";
import PrototypeNotice from "@/Shared/PrototypeNotice/PrototypeNotice";
import { cn } from "@/utils/helpers";

const TABS = [
	{ to: "/owner", label: "Overview", end: true },
	{ to: "/owner/pipeline", label: "Pipeline", end: false },
];

/** The owner's frame: the prototype notice, a slim dashboard header and the page; no storefront chrome. */
export default function OwnerLayout() {
	return (
		<div className="flex min-h-dvh flex-col bg-bg">
			<Helmet>
				<meta name="robots" content="noindex" />
			</Helmet>
			<div className="print:hidden">
				<PrototypeNotice />
				<header className="border-b border-line bg-surface">
					<div className="container-page flex flex-wrap items-center justify-between gap-3 py-3">
						<Link to="/owner" className="font-display text-xl tracking-wide" data-testid="owner-home">
							Advance Suite <span className="text-brass">· Owner</span>
						</Link>
						<nav aria-label="Owner" className="flex items-center gap-1">
							{TABS.map((t) => (
								<NavLink
									key={t.to}
									to={t.to}
									end={t.end}
									className={({ isActive }) =>
										cn(
											"px-3 py-2 text-sm",
											isActive ? "border-b-2 border-brass text-ink" : "text-ink-muted hover:text-ink",
										)
									}
									data-testid={`owner-tab-${t.label.toLowerCase()}`}
								>
									{t.label}
								</NavLink>
							))}
						</nav>
						<Link to="/" className="inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink">
							<ArrowLeft className="size-4" aria-hidden /> Back to the site
						</Link>
					</div>
				</header>
			</div>
			<main id="main" tabIndex={-1} className="container-page flex-1 py-8 focus:outline-none print:p-0">
				<OwnerGate>
					<Outlet />
				</OwnerGate>
			</main>
			<ScrollRestoration />
		</div>
	);
}
