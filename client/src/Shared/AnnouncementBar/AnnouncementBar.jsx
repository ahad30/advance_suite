import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { useEffect, useState } from "react";
import { useGetPublicSettingsQuery } from "@/features/Content/contentApi";
import useMediaQuery, { REDUCED_MOTION } from "@/Hooks/useMediaQuery";

export const ROTATE_MS = 5000;

const control =
	"inline-flex size-8 items-center justify-center text-ink/70 transition-colors hover:text-ink focus-visible:text-ink";

/**
 * The thin bar above the header. Rotates the shop's announcements every 5 seconds, pausing while hovered or focused,
 * when the shopper presses pause, or when the system asks for reduced motion.
 */
export default function AnnouncementBar() {
	const { data } = useGetPublicSettingsQuery();
	const messages = data?.announcements ?? [];
	const [index, setIndex] = useState(0);
	const [paused, setPaused] = useState(false);
	const [hovered, setHovered] = useState(false);
	const reduceMotion = useMediaQuery(REDUCED_MOTION);
	const rotating = messages.length > 1 && !paused && !hovered && !reduceMotion;

	useEffect(() => {
		if (!rotating) return undefined;
		const timer = window.setInterval(() => setIndex((i) => (i + 1) % messages.length), ROTATE_MS);
		return () => window.clearInterval(timer);
	}, [rotating, messages.length]);

	if (messages.length === 0) return <div className="h-9 border-b border-line bg-panel" aria-hidden="true" />;
	const step = (by) => setIndex((i) => (i + by + messages.length) % messages.length);

	return (
		<section
			aria-label="Announcements"
			className="border-b border-line bg-panel text-ink"
			onMouseEnter={() => setHovered(true)}
			onMouseLeave={() => setHovered(false)}
			onFocus={() => setHovered(true)}
			onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setHovered(false)}
			data-testid="announcement-bar"
		>
			<div className="container-page flex h-9 items-center justify-between gap-2">
				{messages.length > 1 ? (
					<button type="button" className={control} onClick={() => step(-1)} aria-label="Previous announcement">
						<ChevronLeft aria-hidden="true" className="size-4" />
					</button>
				) : (
					<span className="size-8" />
				)}
				<p className="min-w-0 truncate text-center text-xs tracking-[0.08em]" data-testid="announcement-text">
					{messages[index % messages.length]}
				</p>
				{messages.length > 1 ? (
					<div className="flex">
						<button type="button" className={control} onClick={() => step(1)} aria-label="Next announcement">
							<ChevronRight aria-hidden="true" className="size-4" />
						</button>
						<button
							type="button"
							className={control}
							onClick={() => setPaused((p) => !p)}
							aria-label={paused ? "Play announcements" : "Pause announcements"}
							aria-pressed={paused}
							data-testid="announcement-pause"
						>
							{paused ? (
								<Play aria-hidden="true" className="size-3.5" />
							) : (
								<Pause aria-hidden="true" className="size-3.5" />
							)}
						</button>
					</div>
				) : (
					<span className="size-8" />
				)}
			</div>
		</section>
	);
}
