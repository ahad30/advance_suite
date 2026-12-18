import { Link } from "react-router-dom";
import DemoRoleSwitcher from "@/Shared/DemoRoleSwitcher/DemoRoleSwitcher";

/** The always-visible line that says what this site is: an independent demonstration, with fictional data. */
export default function PrototypeNotice() {
	return (
		<aside aria-label="About this site" className="bg-night text-[#F3EEE4]" data-testid="prototype-notice">
			<div className="container-page flex flex-wrap items-center justify-center gap-x-4 gap-y-1 py-1.5 text-center text-[11px] leading-4 tracking-[0.04em]">
				<p>
					Independent SaihanLabs demonstration prototype. Not a live store; all products, prices and records are
					fictional.{" "}
					<Link to="/about" className="whitespace-nowrap underline underline-offset-2">
						About this prototype
					</Link>
				</p>
				<DemoRoleSwitcher />
			</div>
		</aside>
	);
}
