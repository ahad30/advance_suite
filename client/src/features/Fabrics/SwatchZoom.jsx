import { ZoomIn, ZoomOut } from "lucide-react";
import { useState } from "react";
import { cn } from "@/utils/helpers";

const ZOOM = 2.5;
const STEP = 8;
//? React 18 only passes the lowercase attribute through, as in ResponsiveImage
const HIGH_PRIORITY = { fetchpriority: "high" };
const clamp = (v) => Math.min(100, Math.max(0, v));
const LENS = 3;

/**
 * A swatch that zooms in place: click or Enter toggles, the pointer or arrow keys move around, Escape zooms out.
 * With `lens`, a mouse hovering the unzoomed swatch also gets a round magnifier that follows it.
 * @param {{ src: string, alt: string, className?: string, lens?: boolean }} props
 */
export default function SwatchZoom({ src, alt, className, lens = false }) {
	const [zoomed, setZoomed] = useState(false);
	const [origin, setOrigin] = useState({ x: 50, y: 50 });
	const [glass, setGlass] = useState(/** @type {{ x: number, y: number } | null} */ (null));

	const hover = (e) => {
		follow(e);
		if (!lens || e.pointerType !== "mouse") return;
		const box = e.currentTarget.getBoundingClientRect();
		setGlass({ x: ((e.clientX - box.left) / box.width) * 100, y: ((e.clientY - box.top) / box.height) * 100 });
	};

	const follow = (e) => {
		if (!zoomed) return;
		const box = e.currentTarget.getBoundingClientRect();
		setOrigin({ x: clamp(((e.clientX - box.left) / box.width) * 100), y: clamp(((e.clientY - box.top) / box.height) * 100) });
	};
	const onKeyDown = (e) => {
		const move = { ArrowLeft: [-STEP, 0], ArrowRight: [STEP, 0], ArrowUp: [0, -STEP], ArrowDown: [0, STEP] }[e.key];
		if (move && zoomed) {
			e.preventDefault();
			setOrigin((o) => ({ x: clamp(o.x + move[0]), y: clamp(o.y + move[1]) }));
		} else if (e.key === "Escape" && zoomed) {
			e.preventDefault();
			setZoomed(false);
		}
	};

	return (
		<div className={cn("relative", className)}>
			<button
				type="button"
				aria-pressed={zoomed}
				aria-label={zoomed ? "Zoom out of the swatch" : "Zoom in on the swatch"}
				onClick={(e) => {
					follow(e);
					setZoomed((z) => !z);
				}}
				onPointerMove={hover}
				onPointerLeave={() => setGlass(null)}
				onKeyDown={onKeyDown}
				className={cn(
					"relative block aspect-square w-full overflow-hidden bg-surface-2",
					zoomed ? "cursor-zoom-out touch-none" : "cursor-zoom-in",
				)}
				data-testid="fabric-zoom"
			>
				<img
					src={src}
					alt={alt}
					decoding="async"
					{...HIGH_PRIORITY}
					className="h-full w-full object-cover transition-transform duration-300 ease-out motion-reduce:transition-none"
					style={{ transform: `scale(${zoomed ? ZOOM : 1})`, transformOrigin: `${origin.x}% ${origin.y}%` }}
					draggable={false}
				/>
				{glass && !zoomed && (
					<span
						aria-hidden="true"
						className="pointer-events-none absolute size-40 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#CDB98F]/70 shadow-[0_18px_50px_-10px_rgb(0_0_0/0.8),inset_0_0_0_6px_rgb(12_14_20/0.35)] motion-safe:animate-fade-in"
						style={{
							left: `${glass.x}%`,
							top: `${glass.y}%`,
							backgroundImage: `url(${src})`,
							backgroundSize: `${LENS * 100}%`,
							backgroundPosition: `${clamp(glass.x)}% ${clamp(glass.y)}%`,
						}}
						data-testid="fabric-lens"
					/>
				)}
			</button>
			<span className="pointer-events-none absolute bottom-3 right-3 flex items-center gap-1.5 bg-bg/85 px-2.5 py-1.5 text-[11px] uppercase tracking-[0.12em] backdrop-blur">
				{zoomed ? (
					<ZoomOut className="size-3.5" aria-hidden="true" />
				) : (
					<ZoomIn className="size-3.5" aria-hidden="true" />
				)}
				{zoomed ? "Move to explore · Esc" : "Zoom 2.5×"}
			</span>
		</div>
	);
}
