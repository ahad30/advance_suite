import { Search } from "lucide-react";
import { Link } from "react-router-dom";
import IconButton from "@/components/IconButton/IconButton";
import useScrolled from "@/Hooks/useScrolled";
import { buttonClasses } from "@/components/Button/buttonClasses";
import { cn } from "@/utils/helpers";
import MegaMenu from "./MegaMenu";
import MobileMenu from "./MobileMenu";

/**
 * The sticky site header. It shrinks from 80px to 64px once the page scrolls, and gains a border so it separates
 * from the content beneath. Search opens the ready-to-wear catalogue; cart and wishlist arrive with retail milestone (e).
 */
export default function Navbar() {
	const scrolled = useScrolled();
	return (
		<header
			className={cn(
				"sticky top-0 z-40 border-b bg-bg/95 backdrop-blur transition-[border-color] duration-300",
				scrolled ? "border-line" : "border-transparent",
			)}
			data-testid="site-header"
			data-scrolled={scrolled}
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
					className="justify-self-center font-display text-2xl font-medium tracking-[0.04em] lg:justify-self-start"
					data-testid="header-logo"
				>
					Advance Suite
				</Link>
				<div className="hidden justify-center lg:flex">
					<MegaMenu />
				</div>
				<div className="flex items-center justify-end">
					<IconButton
						label="Search ready to wear"
						to="/products"
						icon={<Search className="size-5" />}
						className="hidden sm:inline-flex"
						data-testid="header-search"
					/>
					<Link
						to="/wholesale#quote"
						aria-label="Request a quote"
						className={buttonClasses({ size: "sm" })}
						data-testid="header-quote"
					>
						<span className="sm:hidden">Quote</span>
						<span className="hidden sm:inline">Request a quote</span>
					</Link>
				</div>
			</div>
		</header>
	);
}
