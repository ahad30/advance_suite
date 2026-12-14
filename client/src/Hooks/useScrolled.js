import { useEffect, useState } from "react";

/**
 * True once the page has scrolled past `threshold` pixels; updates at most once per animation frame.
 * @param {number} [threshold]
 * @returns {boolean}
 */
export default function useScrolled(threshold = 24) {
	const [scrolled, setScrolled] = useState(() => typeof window !== "undefined" && window.scrollY > threshold);

	useEffect(() => {
		let frame = 0;
		const update = () => {
			frame = 0;
			setScrolled(window.scrollY > threshold);
		};
		const onScroll = () => {
			if (!frame) frame = window.requestAnimationFrame(update);
		};
		update();
		window.addEventListener("scroll", onScroll, { passive: true });
		return () => {
			window.removeEventListener("scroll", onScroll);
			if (frame) window.cancelAnimationFrame(frame);
		};
	}, [threshold]);

	return scrolled;
}
