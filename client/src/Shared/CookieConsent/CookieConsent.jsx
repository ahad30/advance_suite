import { Link } from "react-router-dom";
import Button from "@/components/Button/Button";
import useLocalStorageState from "@/Hooks/useLocalStorageState";

export const COOKIE_NOTICE_KEY = "as-cookie-notice";

/**
 * A notice, not a consent form: the site sets no tracking or advertising cookies, so there is nothing to opt into. Remembered once dismissed. It never takes focus away from the page.
 */
export default function CookieConsent() {
	const [dismissed, setDismissed] = useLocalStorageState(COOKIE_NOTICE_KEY, false);
	if (dismissed) return null;
	return (
		<section
			aria-label="Cookie notice"
			className="fixed inset-x-4 bottom-4 z-40 max-w-md border border-line bg-panel p-5 text-ink shadow-2 animate-rise-in sm:left-6 sm:right-auto"
			data-testid="cookie-notice"
		>
			<p className="text-sm leading-relaxed">
				This demonstration site sets no tracking or advertising cookies. One functional cookie keeps a saved quote request
				linked to this browser.{" "}
				<Link to="/about#privacy" className="underline underline-offset-4">
					What it stores
				</Link>
			</p>
			<Button
				variant="inverse"
				size="sm"
				className="mt-4"
				onClick={() => setDismissed(true)}
				data-testid="cookie-notice-dismiss"
			>
				Got it
			</Button>
		</section>
	);
}
