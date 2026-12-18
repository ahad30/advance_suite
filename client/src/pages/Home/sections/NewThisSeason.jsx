import { ArrowLeft, ArrowRight } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import MaskReveal from "@/components/MaskReveal/MaskReveal";
import ProductCard from "@/components/ProductCard/ProductCard";
import Skeleton from "@/components/Skeleton/Skeleton";
import TiltCard from "@/components/TiltCard/TiltCard";
import { useGetProductsQuery } from "@/features/Products/productsApi";
import useNearViewport from "@/Hooks/useNearViewport";
import { cn } from "@/utils/helpers";

const PARAMS = { sort: "newest", limit: 10 };
const DRAG_THRESHOLD = 6;

/**
 * The newest pieces in the catalogue on a rail you drag sideways with the mouse, swipe on a phone, or step with the
 * arrow buttons. A "Drag" disc follows a fine pointer across the rail.
 */
export default function NewThisSeason() {
	const [nearRef, near] = useNearViewport();
	const { data, isLoading, isError } = useGetProductsQuery(PARAMS, { skip: !near });
	const reduce = useReducedMotion();
	const rail = useRef(/** @type {HTMLUListElement | null} */ (null));
	const drag = useRef({ x: 0, left: 0, moved: false, active: false });
	const [cursor, setCursor] = useState(/** @type {{ x: number, y: number } | null} */ (null));
	const [dragging, setDragging] = useState(false);

	if (isError || (data && data.rows.length === 0)) return <div ref={nearRef} />;
	const loading = !near || isLoading || !data;

	/** @param {1 | -1} dir */
	const step = (dir) => {
		const el = rail.current;
		el?.scrollBy?.({ left: dir * el.clientWidth * 0.8, behavior: reduce ? "auto" : "smooth" });
	};

	/** @param {import("react").PointerEvent<HTMLUListElement>} e */
	const down = (e) => {
		if (e.pointerType !== "mouse" || e.button !== 0) return;
		drag.current = { x: e.clientX, left: e.currentTarget.scrollLeft, moved: false, active: true };
	};
	/** @param {import("react").PointerEvent<HTMLUListElement>} e */
	const move = (e) => {
		if (e.pointerType === "mouse") {
			const box = e.currentTarget.getBoundingClientRect();
			setCursor({ x: e.clientX - box.left, y: e.clientY - box.top });
		}
		const d = drag.current;
		if (!d.active) return;
		const dx = e.clientX - d.x;
		if (!d.moved && Math.abs(dx) > DRAG_THRESHOLD) {
			d.moved = true;
			setDragging(true);
			e.currentTarget.setPointerCapture(e.pointerId);
		}
		if (d.moved) e.currentTarget.scrollLeft = d.left - dx;
	};
	const up = () => {
		drag.current.active = false;
		setDragging(false);
	};

	return (
		<section
			ref={nearRef}
			aria-labelledby="home-new-season"
			className="section-y overflow-hidden"
			aria-busy={loading}
			data-testid="home-new-season"
		>
			<div className="container-page flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
				<div>
					<p className="eyebrow">Just in</p>
					<h2 id="home-new-season" className="mt-4 font-display text-display-md font-medium leading-none">
						<MaskReveal>
							New <span className="italic text-brass">this</span> season
						</MaskReveal>
					</h2>
				</div>
				<div className="flex items-center gap-3">
					<Link to="/products?sort=newest" className="link-underline mr-3 text-xs uppercase tracking-[0.14em]">
						See everything new
					</Link>
					{[-1, 1].map((dir) => (
						<button
							key={dir}
							type="button"
							onClick={() => step(/** @type {1 | -1} */ (dir))}
							aria-label={dir < 0 ? "Previous pieces" : "Next pieces"}
							className="grid size-11 place-items-center border border-ink transition-colors hover:bg-ink hover:text-bg"
							data-testid={`home-new-season-${dir < 0 ? "prev" : "next"}`}
						>
							{dir < 0 ? (
								<ArrowLeft className="size-4" aria-hidden="true" />
							) : (
								<ArrowRight className="size-4" aria-hidden="true" />
							)}
						</button>
					))}
				</div>
			</div>

			<div className="relative mt-10">
				<ul
					ref={rail}
					onPointerDown={down}
					onPointerMove={move}
					onPointerUp={up}
					onPointerCancel={up}
					onPointerLeave={() => setCursor(null)}
					onClickCapture={(e) => {
						if (drag.current.moved) {
							e.preventDefault();
							e.stopPropagation();
							drag.current.moved = false;
						}
					}}
					onDragStart={(e) => e.preventDefault()}
					className={cn(
						"flex gap-5 overflow-x-auto px-4 pb-4 scroll-px-4 md:px-6 md:scroll-px-6 lg:px-[max(2.5rem,calc((100vw-1440px)/2+2.5rem))] lg:scroll-px-[max(2.5rem,calc((100vw-1440px)/2+2.5rem))] [scrollbar-width:none] sm:gap-8 [&::-webkit-scrollbar]:hidden",
						dragging
							? "cursor-grabbing select-none"
							: cn("snap-x snap-mandatory", reduce ? "cursor-grab" : "md:cursor-none"),
					)}
					aria-label="Newest pieces"
					data-testid="home-new-season-rail"
				>
					{loading
						? Array.from({ length: 5 }, (_, i) => (
								<li key={i} className="w-[68vw] shrink-0 sm:w-[38vw] lg:w-[22rem]">
									<Skeleton className="aspect-product w-full" />
								</li>
							))
						: data.rows.map((p, i) => (
								<li key={p.slug} className="w-[68vw] shrink-0 snap-start sm:w-[38vw] lg:w-[22rem]">
									<span className="mb-3 block font-display text-sm text-ink-muted">
										{String(i + 1).padStart(2, "0")}
									</span>
									<TiltCard>
										<ProductCard product={p} />
									</TiltCard>
								</li>
							))}
				</ul>
				{cursor && !reduce && (
					<span
						aria-hidden="true"
						className={cn(
							"pointer-events-none absolute left-0 top-0 z-10 hidden size-20 place-items-center rounded-full bg-ink text-[10px] uppercase tracking-[0.2em] text-bg transition-[scale] duration-200 md:grid",
							dragging ? "scale-75" : "scale-100",
						)}
						style={{ transform: `translate(${cursor.x - 40}px, ${cursor.y - 40}px)` }}
					>
						Drag
					</span>
				)}
			</div>
		</section>
	);
}
