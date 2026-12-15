import { useCallback, useEffect, useRef, useState } from "react";

/**
 * @typedef {object} CarouselOptions
 * @property {number} count
 * @property {number} interval milliseconds per slide while playing
 * @property {boolean} reduceMotion autoplay starts off when true
 */

/** @param {EventTarget} target */
const isKeyboardFocus = (target) => {
	try {
		return target instanceof Element && target.matches(":focus-visible");
	} catch {
		return false;
	}
};

/**
 * Slide index and autoplay for the home hero.
 * Autoplay holds while a mouse is over the hero, keyboard focus is inside it, the tab is hidden or the hero is off
 * screen, and resumes after. Any manual move or `stop()` turns it off until the visitor presses play.
 * @param {CarouselOptions} options
 */
export default function useHeroCarousel({ count, interval, reduceMotion }) {
	const [state, setState] = useState({ index: 0, seen: 1 });
	const { index, seen } = state;
	const show = useCallback(
		(/** @type {(i: number) => number} */ pick) =>
			setState((s) => {
				const to = ((pick(s.index) % count) + count) % count;
				return { index: to, seen: s.seen | (1 << to) };
			}),
		[count],
	);
	const [choice, setChoice] = useState(/** @type {boolean | null} */ (null));
	const [hover, setHover] = useState(false);
	const [focus, setFocus] = useState(false);
	const [hidden, setHidden] = useState(() => typeof document !== "undefined" && document.visibilityState === "hidden");
	const [offscreen, setOffscreen] = useState(false);
	const [node, setNode] = useState(/** @type {HTMLElement | null} */ (null));
	const elapsed = useRef(0);
	const shownIndex = useRef(index);

	const autoplay = choice ?? !reduceMotion;
	const playing = autoplay && !hover && !focus && !hidden && !offscreen;

	useEffect(() => {
		if (shownIndex.current !== index) {
			shownIndex.current = index;
			elapsed.current = 0;
		}
		if (!playing) return undefined;
		const start = Date.now();
		const timer = window.setTimeout(() => show((i) => i + 1), Math.max(0, interval - elapsed.current));
		return () => {
			window.clearTimeout(timer);
			elapsed.current += Date.now() - start;
		};
	}, [playing, index, interval, show]);

	useEffect(() => {
		const onChange = () => setHidden(document.visibilityState === "hidden");
		document.addEventListener("visibilitychange", onChange);
		return () => document.removeEventListener("visibilitychange", onChange);
	}, []);

	useEffect(() => {
		if (!node || typeof IntersectionObserver === "undefined") return undefined;
		const observer = new IntersectionObserver(([entry]) => setOffscreen(entry.intersectionRatio < 0.35), {
			threshold: [0, 0.35, 1],
		});
		observer.observe(node);
		return () => observer.disconnect();
	}, [node]);

	const go = useCallback(
		(/** @type {number} */ to) => {
			setChoice(false);
			show(() => to);
		},
		[show],
	);
	const next = useCallback(() => {
		setChoice(false);
		show((i) => i + 1);
	}, [show]);
	const prev = useCallback(() => {
		setChoice(false);
		show((i) => i - 1);
	}, [show]);
	const hasSeen = useCallback((/** @type {number} */ i) => (seen & (1 << i)) !== 0, [seen]);
	const stop = useCallback(() => setChoice(false), []);
	const toggle = useCallback(() => setChoice(!autoplay), [autoplay]);

	/** Spread onto the hero's root element. */
	const rootProps = {
		ref: setNode,
		onPointerEnter: (/** @type {import("react").PointerEvent} */ e) => e.pointerType === "mouse" && setHover(true),
		onPointerLeave: () => setHover(false),
		onFocus: (/** @type {import("react").FocusEvent} */ e) => {
			//? a mouse click also focuses a button; only keyboard focus should hold the slideshow
			if (isKeyboardFocus(e.target)) setFocus(true);
		},
		onBlur: (/** @type {import("react").FocusEvent} */ e) => {
			if (!e.currentTarget.contains(/** @type {Node | null} */ (e.relatedTarget))) setFocus(false);
		},
	};

	return { index, hasSeen, go, next, prev, stop, toggle, autoplay, playing, rootProps };
}
