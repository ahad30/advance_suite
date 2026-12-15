import { useEffect, useState } from "react";

/**
 * Whether an element has come within `margin` of the viewport; stays true once it has.
 * Used to hold back a section's requests until the visitor is about to reach it.
 * @param {string} [margin] how far ahead to start, e.g. "600px"
 * @returns {[(node: Element | null) => void, boolean]}
 */
export default function useNearViewport(margin = "600px") {
	const [node, setNode] = useState(/** @type {Element | null} */ (null));
	//? without IntersectionObserver there is nothing to wait for, so the section loads at once
	const [near, setNear] = useState(() => typeof IntersectionObserver === "undefined");

	useEffect(() => {
		if (!node || near) return undefined;
		const observer = new IntersectionObserver(
			(entries) => {
				if (entries.some((e) => e.isIntersecting)) {
					setNear(true);
					observer.disconnect();
				}
			},
			{ rootMargin: `${margin} 0px` },
		);
		observer.observe(node);
		return () => observer.disconnect();
	}, [node, near, margin]);

	return [setNode, near];
}
