import { ArrowRight, Search } from "lucide-react";
import { motion, useScroll, useSpring } from "motion/react";
import { useState } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { buttonClasses } from "@/components/Button/buttonClasses";
import IconButton from "@/components/IconButton/IconButton";
import { selectMobileMenuOpen } from "@/features/UI/uiSlice";
import useHideOnScroll from "@/Hooks/useHideOnScroll";
import useMediaQuery, { REDUCED_MOTION } from "@/Hooks/useMediaQuery";
import useScrolled from "@/Hooks/useScrolled";
import { cn } from "@/utils/helpers";
import LogoMark from "./LogoMark";
import MegaMenu from "./MegaMenu";
import MobileMenu from "./MobileMenu";

const EASE = [0.22, 1, 0.36, 1];

/**
 * The sticky site header. Once the page scrolls it shrinks from 80px to 64px and turns to frosted glass with a gold
 * reading-progress line. Scrolling down tucks it away and scrolling up brings it back, except while the menu is open,
 * the pointer or keyboard focus is inside it, or the visitor prefers reduced motion.
 */
export default function Navbar() {
	const scrolled = useScrolled();
	const tucked = useHideOnScroll();
	const reduce = useMediaQuery(REDUCED_MOTION);
	const menuOpen = useSelector(selectMobileMenuOpen);
	const [engaged, setEngaged] = useState(false);
	const hidden = tucked && !reduce && !menuOpen && !engaged;
	const { scrollYProgress } = useScroll();
	const progress = useSpring(scrollYProgress, { stiffness: 220, damping: 32, mass: 0.4 });

	return (
		<motion.header
			className={cn(
				"sticky top-0 z-40 border-b transition-[background-color,border-color,box-shadow,backdrop-filter] duration-500",
				scrolled
					? "border-[#CDB98F]/15 bg-bg/70 shadow-[0_12px_32px_-16px_rgb(0_0_0/0.7)] backdrop-blur-xl backdrop-saturate-150"
					: "border-transparent bg-bg",
			)}
			animate={{ y: hidden ? "-100%" : "0%" }}
			transition={{ duration: reduce ? 0 : 0.45, ease: EASE }}
			onPointerEnter={() => setEngaged(true)}
			onPointerLeave={() => setEngaged(false)}
			onFocus={() => setEngaged(true)}
			onBlur={(e) => {
				if (!e.currentTarget.contains(/** @type {Node | null} */ (e.relatedTarget))) setEngaged(false);
			}}
			data-testid="site-header"
			data-scrolled={scrolled}
			data-hidden={hidden}
		>
			<div
				className={cn(
					"container-page grid grid-cols-[1fr_auto_1fr] items-center transition-[height] duration-300 ease-out lg:grid-cols-[auto_1fr_auto] lg:gap-10",
					scrolled ? "h-16" : "h-20",
				)}
			>
				<div className="flex items-center lg:hidden">
					<MobileMenu />
				</div>
				<Link
					to="/"
					className="flex items-center gap-3 justify-self-center lg:justify-self-start"
					data-testid="header-logo"
				>
					<LogoMark className={cn("hidden transition-[width,height] duration-300 sm:block", scrolled && "size-8")} />
					<span className="font-display text-2xl font-medium tracking-[0.04em]">Advance Suite</span>
				</Link>
				<div className="hidden justify-center lg:flex">
					<MegaMenu />
				</div>
				<div className="flex items-center justify-end gap-1">
					<IconButton
						label="Search ready to wear"
						to="/products"
						icon={<Search className="size-5" />}
						className="hidden sm:inline-flex"
						data-testid="header-search"
					/>
					<Link
						to="/quote"
						aria-label="Request a quote"
						className={buttonClasses({ variant: "accent", size: "sm", className: "group relative overflow-hidden" })}
						data-testid="header-quote"
					>
						<span
							aria-hidden="true"
							className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/55 to-transparent motion-safe:animate-[cta-sheen_6s_ease-in-out_infinite] motion-reduce:hidden"
						/>
						<span className="sm:hidden">Quote</span>
						<span className="hidden sm:inline">Request a quote</span>
						<ArrowRight
							aria-hidden="true"
							className="hidden size-3.5 transition-transform duration-300 group-hover:translate-x-1 sm:block"
						/>
					</Link>
				</div>
			</div>
			<motion.span
				aria-hidden="true"
				className={cn(
					"absolute inset-x-0 bottom-[-1px] h-px origin-left bg-gradient-to-r from-[#CDB98F]/40 via-[#CDB98F] to-[#FFF4DC] transition-opacity duration-500",
					scrolled ? "opacity-100" : "opacity-0",
				)}
				style={{ scaleX: progress }}
				data-testid="header-progress"
			/>
		</motion.header>
	);
}
