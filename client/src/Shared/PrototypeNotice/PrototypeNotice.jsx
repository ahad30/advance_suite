import { Link } from "react-router-dom";

/** The always-visible line that says what this site is: an independent demonstration, with fictional data. */
export default function PrototypeNotice() {
	return (
		<aside aria-label="About this site" className="bg-accent text-accent-ink" data-testid="prototype-notice">
			<p className="container-page py-1.5 text-center text-[11px] leading-4 tracking-[0.04em]">
				Independent SaihanLabs demonstration prototype. Not a live store; all products, prices and records are fictional.{" "}
				<Link to="/about" className="whitespace-nowrap underline underline-offset-2">
					About this prototype
				</Link>
			</p>
		</aside>
	);
}
