import { lazy, Suspense, useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import useNearViewport from "@/Hooks/useNearViewport";
import Hero from "./sections/Hero";
import Journey from "./sections/Journey";

const BelowTheFold = lazy(() => import("./sections/BelowTheFold"));

/** Waits for the browser to be idle after the first paint; the rest of the page is built then if not sooner. */
function useIdle() {
	const [idle, setIdle] = useState(false);
	useEffect(() => {
		if (window.requestIdleCallback) {
			const id = window.requestIdleCallback(() => setIdle(true), { timeout: 4000 });
			return () => window.cancelIdleCallback(id);
		}
		const id = window.setTimeout(() => setIdle(true), 300);
		return () => window.clearTimeout(id);
	}, []);
	return idle;
}

/** The home page: the hero and the two ways in first; the showroom, cloth, label and collection sections follow. */
export default function Home() {
	const [cloth, setCloth] = useState(/** @type {string | undefined} */ (undefined));
	const [ref, near] = useNearViewport("900px");
	const idle = useIdle();
	const placeholder = <div className="min-h-screen" aria-hidden="true" />;

	return (
		<>
			<Helmet>
				<title>Advance Suite | Wholesale and ready-to-wear tailoring</title>
				<meta
					name="description"
					content="Wholesale, private-label and ready-to-wear tailoring. An independent SaihanLabs demonstration prototype."
				/>
			</Helmet>
			<Hero cloth={cloth} onCloth={setCloth} />
			<Journey />
			<div ref={ref} data-testid="home-rest">
				{near || idle ? (
					<Suspense fallback={placeholder}>
						<BelowTheFold cloth={cloth} onCloth={setCloth} />
					</Suspense>
				) : (
					placeholder
				)}
			</div>
		</>
	);
}
