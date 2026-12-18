import { motion } from "motion/react";
import useMediaQuery, { REDUCED_MOTION } from "@/Hooks/useMediaQuery";

const EASE = [0.22, 1, 0.36, 1];

/**
 * Lifts a heading's text up out of a mask the first time the mask scrolls into view; the hidden text itself never
 * intersects, so the mask is what is watched. The text stays in the DOM as it is,
 * so the heading reads the same to screen readers; under reduced motion it renders plainly.
 * @param {{ children: import("react").ReactNode, delay?: number }} props
 */
export default function MaskReveal({ children, delay = 0 }) {
	const reduce = useMediaQuery(REDUCED_MOTION);
	if (reduce) return <>{children}</>;
	return (
		<motion.span
			className="block overflow-hidden pb-[0.12em] -mb-[0.12em]"
			initial="hidden"
			whileInView="shown"
			viewport={{ once: true, margin: "0px 0px -12% 0px" }}
		>
			<motion.span
				className="block"
				variants={{ hidden: { y: "108%", rotate: 1.5 }, shown: { y: "0%", rotate: 0 } }}
				transition={{ duration: 1, ease: EASE, delay }}
				style={{ transformOrigin: "0% 100%" }}
			>
				{children}
			</motion.span>
		</motion.span>
	);
}
