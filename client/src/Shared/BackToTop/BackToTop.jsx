import { ArrowUp } from "lucide-react";
import useMediaQuery, { REDUCED_MOTION } from "@/Hooks/useMediaQuery";
import useScrolled from "@/Hooks/useScrolled";
import { cn } from "@/utils/helpers";

/** A button that appears after the first screenful of scrolling and returns to the top of the page. */
export default function BackToTop() {
	const visible = useScrolled(window.innerHeight);
	const reduceMotion = useMediaQuery(REDUCED_MOTION);

	return (
		<button
			type="button"
			aria-label="Back to top"
			onClick={() => window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" })}
			tabIndex={visible ? 0 : -1}
			aria-hidden={!visible}
			className={cn(
				"fixed bottom-6 right-6 z-30 inline-flex size-12 items-center justify-center border border-line bg-bg text-ink shadow-1 transition-[opacity,transform] duration-300 ease-out hover:border-ink",
				visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0",
			)}
			data-testid="back-to-top"
		>
			<ArrowUp aria-hidden="true" className="size-5" />
		</button>
	);
}
