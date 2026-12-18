import { cn } from "@/utils/helpers";

/**
 * A thin frame with a gold light that travels round it, for the one call to action that should draw the eye.
 * The child is the button itself; under reduced motion the light stands still as a faint gold frame.
 * @param {{ children: import("react").ReactNode, className?: string }} props
 */
export default function MovingBorder({ children, className }) {
	return (
		<span className={cn("relative isolate inline-flex overflow-hidden p-[1.5px]", className)} data-moving-border="">
			<span aria-hidden="true" className="absolute inset-0 -z-10 bg-[#CDB98F]/30" />
			<span
				aria-hidden="true"
				className="absolute left-1/2 top-1/2 -z-10 aspect-square w-[max(200%,16rem)] -translate-x-1/2 -translate-y-1/2 bg-[conic-gradient(from_0deg,transparent_0deg,transparent_250deg,#CDB98F_320deg,#FFF4DC_345deg,transparent_360deg)] motion-safe:animate-[spin_4.5s_linear_infinite] motion-reduce:hidden"
			/>
			{children}
		</span>
	);
}
