import { motion } from "motion/react";
import useMediaQuery, { REDUCED_MOTION } from "@/Hooks/useMediaQuery";

const EASE = [0.22, 1, 0.36, 1];
const VIEW = { once: true, margin: "0px 0px -20% 0px" };

/** A gold lamp over the closing section: a bright rule that widens, and a cone of light opening beneath it. */
export default function FinalLamp() {
	const reduce = useMediaQuery(REDUCED_MOTION);
	const grow = (from, to) =>
		reduce
			? { initial: false, animate: { width: to } }
			: { initial: { width: from }, whileInView: { width: to }, viewport: VIEW };
	return (
		<div
			aria-hidden="true"
			className="pointer-events-none absolute inset-x-0 top-0 -z-10 flex h-[34rem] justify-center overflow-hidden lg:justify-start lg:pl-[12%]"
		>
			<motion.div
				{...grow("8rem", "34rem")}
				transition={{ duration: 1.4, ease: EASE, delay: 0.2 }}
				className="absolute top-0 h-[26rem] max-w-[90vw] bg-[conic-gradient(from_180deg_at_50%_0%,transparent_140deg,rgb(205_185_143/0.5)_180deg,transparent_220deg)] [mask-image:linear-gradient(to_bottom,black,transparent)]"
			/>
			<motion.div
				{...grow("6rem", "18rem")}
				transition={{ duration: 1.4, ease: EASE, delay: 0.2 }}
				className="absolute -top-16 h-32 max-w-[70vw] rounded-full bg-[#CDB98F]/55 blur-3xl"
			/>
			<motion.div
				{...grow("6rem", "22rem")}
				transition={{ duration: 1.4, ease: EASE, delay: 0.2 }}
				className="absolute top-0 h-px max-w-[80vw] bg-gradient-to-r from-transparent via-[#FFF4DC] to-transparent shadow-[0_0_24px_4px_rgb(205_185_143/0.55)]"
			/>
		</div>
	);
}
