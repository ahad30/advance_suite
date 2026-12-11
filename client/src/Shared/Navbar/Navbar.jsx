import { Heart, Search, ShoppingBag } from "lucide-react";
import { Link } from "react-router-dom";
import IconButton from "@/components/IconButton/IconButton";
import useScrolled from "@/Hooks/useScrolled";
import { cn } from "@/utils/helpers";
import MegaMenu from "./MegaMenu";
import MobileMenu from "./MobileMenu";

/**
 * The sticky site header. It shrinks from 80px to 64px once the page scrolls, and gains a border so it separates
 * from the content beneath. Search, wishlist and cart counts arrive with milestone (e); search opens the shop until then.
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
					<IconButton label="Search" to="/products" icon={<Search className="size-5" />} data-testid="header-search" />
					<IconButton
						label="Wishlist"
						to="/wishlist"
						icon={<Heart className="size-5" />}
						className="hidden sm:inline-flex"
						data-testid="header-wishlist"
					/>
					<IconButton label="Cart" to="/cart" icon={<ShoppingBag className="size-5" />} data-testid="header-cart" />
				</div>
			</div>
		</header>
	);
}
