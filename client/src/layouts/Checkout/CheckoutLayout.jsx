import { ArrowLeft, Lock } from "lucide-react";
import { Link, Outlet, ScrollRestoration } from "react-router-dom";

/**
 * Checkout and order confirmation (milestone f): only the logo, a way back to the cart and a reassurance line,
 * so nothing pulls the shopper away mid-checkout.
 */
export default function CheckoutLayout() {
	return (
		<div className="flex min-h-dvh flex-col">
			<header className="border-b border-line" data-testid="checkout-header">
				<div className="container-page grid h-20 grid-cols-[1fr_auto_1fr] items-center">
					<Link
						to="/cart"
						className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.14em] text-ink-muted hover:text-ink"
					>
						<ArrowLeft aria-hidden="true" className="size-4" />
						<span className="hidden sm:inline">Back to cart</span>
						<span className="sm:hidden">Cart</span>
					</Link>
					<Link to="/" className="font-display text-2xl font-medium tracking-[0.04em]">
						Advance Suite
					</Link>
					<p className="inline-flex items-center justify-end gap-2 text-xs text-ink-muted">
						<Lock aria-hidden="true" className="size-4" />
						<span className="hidden sm:inline">Secure checkout</span>
					</p>
				</div>
			</header>
			<main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
				<Outlet />
			</main>
			<footer className="border-t border-line py-6">
				<p className="container-page text-xs text-ink-muted">© {new Date().getFullYear()} Advance Suite</p>
			</footer>
			<ScrollRestoration />
		</div>
	);
}
