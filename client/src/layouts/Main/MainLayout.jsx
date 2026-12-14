import { Outlet, ScrollRestoration } from "react-router-dom";
import AnnouncementBar from "@/Shared/AnnouncementBar/AnnouncementBar";
import BackToTop from "@/Shared/BackToTop/BackToTop";
import CookieConsent from "@/Shared/CookieConsent/CookieConsent";
import Footer from "@/Shared/Footer/Footer";
import Navbar from "@/Shared/Navbar/Navbar";
import PrototypeNotice from "@/Shared/PrototypeNotice/PrototypeNotice";

/** The storefront frame: prototype notice, announcement bar, sticky header, the page, footer, and the site-wide extras. */
export default function MainLayout() {
	return (
		<div className="flex min-h-dvh flex-col">
			<a
				href="#main"
				className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:bg-ink focus:px-4 focus:py-3 focus:text-sm focus:text-bg"
			>
				Skip to content
			</a>
			<PrototypeNotice />
			<AnnouncementBar />
			<Navbar />
			<main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
				<Outlet />
			</main>
			<Footer />
			<BackToTop />
			<CookieConsent />
			<ScrollRestoration />
		</div>
	);
}
