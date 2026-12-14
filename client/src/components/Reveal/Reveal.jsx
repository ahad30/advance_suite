import { motion, useReducedMotion } from "motion/react";

/**
 * @typedef {object} RevealProps
 * @property {number} [delay] seconds, for staggering a row of items
 * @property {string} [className]
 * @property {import("react").ReactNode} children
 */

/**
 * Fades and lifts its content in the first time it scrolls into view. Renders plainly under reduced motion.
 * @param {RevealProps} props
 */
export default function Reveal({ delay = 0, className, children }) {
	const reduce = useReducedMotion();
	if (reduce) return <div className={className}>{children}</div>;
	return (
		<motion.div
			className={className}
			initial={{ opacity: 0, y: 24 }}
			whileInView={{ opacity: 1, y: 0 }}
			viewport={{ once: true, margin: "0px 0px -10% 0px" }}
			transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay }}
		>
			{children}
		</motion.div>
	);
}
