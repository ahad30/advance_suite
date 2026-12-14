import { ZoomIn, ZoomOut } from "lucide-react";
import { useState } from "react";
import { cn } from "@/utils/helpers";

const ZOOM = 2.5;
const STEP = 8;
//? React 18 only passes the lowercase attribute through, as in ResponsiveImage
const HIGH_PRIORITY = { fetchpriority: "high" };
const clamp = (v) => Math.min(100, Math.max(0, v));

/**
 * A swatch that zooms in place: click or Enter toggles, the pointer or arrow keys move around, Escape zooms out.
 * @param {{ src: string, alt: string, className?: string }} props
 */
export default function SwatchZoom({ src, alt, className }) {
	const [zoomed, setZoomed] = useState(false);
	const [origin, setOrigin] = useState({ x: 50, y: 50 });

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
				onPointerMove={follow}
				onKeyDown={onKeyDown}
				className={cn(
					"block aspect-square w-full overflow-hidden bg-surface-2",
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
