import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/** Scrolls to the element named by the URL hash (/wholesale#quote) once the page has rendered it. */
export default function useScrollToHash() {
	const { hash } = useLocation();
	useEffect(() => {
		if (!hash) return undefined;
		const frame = requestAnimationFrame(() => document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView());
		return () => cancelAnimationFrame(frame);
	}, [hash]);
}
