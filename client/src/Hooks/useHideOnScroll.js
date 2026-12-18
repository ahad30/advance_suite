import { useEffect, useState } from "react";

/**
 * True while the reader scrolls down past `offset`, false again as soon as they scroll up or return near the top.
 * Movements smaller than `delta` are ignored, so a trackpad's jitter does not flicker the header.
 * @param {{ offset?: number, delta?: number }} [options]
 * @returns {boolean}
 */
export default function useHideOnScroll({ offset = 320, delta = 8 } = {}) {
	const [hidden, setHidden] = useState(false);

	useEffect(() => {
		let last = window.scrollY;
		let frame = 0;
		const update = () => {
			frame = 0;
			const y = window.scrollY;
			if (y < offset) {
				setHidden(false);
				last = y;
				return;
			}
			if (Math.abs(y - last) < delta) return;
			setHidden(y > last);
			last = y;
		};
		const onScroll = () => {
			if (!frame) frame = window.requestAnimationFrame(update);
		};
		window.addEventListener("scroll", onScroll, { passive: true });
		return () => {
			window.removeEventListener("scroll", onScroll);
			if (frame) window.cancelAnimationFrame(frame);
		};
	}, [offset, delta]);

	return hidden;
}
