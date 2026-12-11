import { Link, Outlet } from "react-router-dom";

/**
 * Site frame: header, page outlet, footer. Milestone (c) replaces the header and footer with the full Navbar
 * (mega menu, search, cart) and Footer from Shared/.
 */
export default function MainLayout() {
	return (
		<div className="flex min-h-dvh flex-col">
			<a
				href="#main"
				className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-surface focus:px-4 focus:py-2"
			>
				Skip to content
			</a>
			<header className="border-b border-line">
				<div className="container-page flex h-16 items-center justify-between">
					<Link to="/" className="font-display text-2xl tracking-wide" data-testid="header-logo">
						Advance Suite
					</Link>
					<span className="eyebrow">Tailoring</span>
				</div>
			</header>
			<main id="main" className="flex-1">
				<Outlet />
			</main>
			<footer className="border-t border-line py-8">
				<p className="container-page text-sm text-ink-muted">© {new Date().getFullYear()} Advance Suite</p>
			</footer>
		</div>
	);
}
