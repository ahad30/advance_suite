import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import useMediaQuery, { REDUCED_MOTION } from "@/Hooks/useMediaQuery";
import { cn } from "@/utils/helpers";

const SPRING = { stiffness: 220, damping: 22, mass: 0.6 };

/**
 * Tilts its content a few degrees toward a mouse pointer and lays a soft gold light where the pointer is.
 * Touch, pen and reduced motion get the content as it is.
 * @param {{ children: import("react").ReactNode, className?: string, max?: number }} props
 */
export default function TiltCard({ children, className, max = 6 }) {
	const reduce = useMediaQuery(REDUCED_MOTION);
	const px = useMotionValue(0.5);
	const py = useMotionValue(0.5);
	const rotateY = useSpring(useTransform(px, [0, 1], [-max, max]), SPRING);
	const rotateX = useSpring(useTransform(py, [0, 1], [max, -max]), SPRING);
	const glow = useTransform(
		[px, py],
		([x, y]) => `radial-gradient(22rem circle at ${x * 100}% ${y * 100}%, rgb(205 185 143 / 0.22), transparent 60%)`,
	);
	const opacity = useSpring(0, SPRING);

	if (reduce) return <div className={className}>{children}</div>;

	const move = (e) => {
		if (e.pointerType !== "mouse") return;
		const box = e.currentTarget.getBoundingClientRect();
		px.set((e.clientX - box.left) / box.width);
		py.set((e.clientY - box.top) / box.height);
		opacity.set(1);
	};
	const leave = () => {
		px.set(0.5);
		py.set(0.5);
		opacity.set(0);
	};

	return (
		<div className={cn("[perspective:900px]", className)} onPointerMove={move} onPointerLeave={leave}>
			<motion.div className="relative [transform-style:preserve-3d]" style={{ rotateX, rotateY }}>
				{children}
				<motion.span
					aria-hidden="true"
					className="pointer-events-none absolute inset-0 z-10 mix-blend-screen"
					style={{ background: glow, opacity }}
				/>
			</motion.div>
		</div>
	);
}
