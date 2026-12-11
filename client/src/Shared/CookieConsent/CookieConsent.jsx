import { Link } from "react-router-dom";
import Button from "@/components/Button/Button";
import useLocalStorageState from "@/Hooks/useLocalStorageState";

export const COOKIE_NOTICE_KEY = "as-cookie-notice";

/**
 * A notice, not a consent form: the site sets one essential cookie (the guest cart) and nothing for tracking,
 * so there is nothing to opt into. Remembered once dismissed. It never takes focus away from the page.
 */
export default function CookieConsent() {
	const [dismissed, setDismissed] = useLocalStorageState(COOKIE_NOTICE_KEY, false);
	if (dismissed) return null;
	return (
		<section
			aria-label="Cookie notice"
			className="fixed inset-x-4 bottom-4 z-40 max-w-md bg-ink p-5 text-bg shadow-2 animate-rise-in sm:left-6 sm:right-auto"
			data-testid="cookie-notice"
		>
			<p className="text-sm leading-relaxed">
				We use one essential cookie to keep your cart and wishlist together. No tracking or advertising cookies.{" "}
				<Link to="/privacy" className="underline underline-offset-4">
					Privacy policy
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
