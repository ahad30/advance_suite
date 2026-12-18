import * as NavigationMenu from "@radix-ui/react-navigation-menu";
import { ArrowRight, ChevronDown } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import ResponsiveImage from "@/components/ResponsiveImage/ResponsiveImage";
import Skeleton from "@/components/Skeleton/Skeleton";
import {
	FABRIC_PREVIEW_PARAMS,
	useGetCategoriesQuery,
	useGetCollectionsQuery,
	useGetFabricsQuery,
} from "@/features/Catalog/catalogApi";
import { categoryPath, collectionPath, fabricPath, NAV_ITEMS } from "@/utils/navigation";

const topLink =
	"group relative isolate inline-flex h-10 items-center gap-1 px-3.5 text-xs font-medium uppercase tracking-[0.14em] text-ink transition-colors hover:text-accent data-[state=open]:text-accent";
const SPRING = { type: "spring", stiffness: 420, damping: 36 };
const SHOP_PATHS = ["/products", "/category", "/collection"];

/** The pill that slides under whichever top item the pointer is on, and the gold mark under the current page. */
function Marks({ hovered, active }) {
	return (
		<>
			{hovered && (
				<motion.span
					layoutId="nav-hover"
					transition={SPRING}
					aria-hidden="true"
					className="absolute inset-0 -z-10 rounded-full bg-ink/[0.07] ring-1 ring-inset ring-[#CDB98F]/25"
				/>
			)}
			{active && (
				<motion.span
					layoutId="nav-active"
					transition={SPRING}
					aria-hidden="true"
					className="absolute bottom-0.5 left-1/2 h-[3px] w-5 -translate-x-1/2 rounded-full bg-[#CDB98F] shadow-[0_0_10px_rgb(205_185_143/0.8)]"
				/>
			)}
		</>
	);
}

/** Each column of the open panel rises in a beat after the one before it. */
const beat = (/** @type {number} */ i) => ({ animationDelay: `${80 + i * 70}ms` });
const column = "motion-safe:animate-stagger-rise";

/** A link that closes the menu when followed. */
function MenuLink({ to, className, children, ...rest }) {
	return (
		<NavigationMenu.Link asChild>
			<Link to={to} className={className} {...rest}>
				{children}
			</Link>
		</NavigationMenu.Link>
	);
}

function ColumnSkeleton() {
	return (
		<div className="flex flex-col gap-3" aria-hidden="true">
			{[0, 1, 2, 3, 4].map((i) => (
				<Skeleton key={i} className="h-4 w-32" />
			))}
		</div>
	);
}

/**
 * The desktop navigation: "Ready to Wear" opens a panel with categories (live counts), collections, a featured fabric and a
 * wholesale tile. Radix handles the keyboard: arrows move between top items, Enter/Space/↓ open, Esc closes
 * and returns focus to the trigger.
 */
export default function MegaMenu() {
	const { pathname } = useLocation();
	const [hovered, setHovered] = useState(/** @type {string | null} */ (null));
	const categories = useGetCategoriesQuery();
	const collections = useGetCollectionsQuery();
	const fabrics = useGetFabricsQuery(FABRIC_PREVIEW_PARAMS);
	const featuredFabric = [...(fabrics.data?.rows ?? [])].sort((a, b) => b.productCount - a.productCount)[0];

	return (
		//? no Viewport (Radix ref warning on React 18); Radix wraps the list in a relative div, made static so the panel spans the sticky header
		<NavigationMenu.Root className="hidden lg:block [&>div]:!static" aria-label="Main" data-testid="mega-menu">
			<NavigationMenu.List className="flex items-center" onPointerLeave={() => setHovered(null)}>
				{NAV_ITEMS.map((item) =>
					"menu" in item ? (
						<NavigationMenu.Item key={item.label} value="ready-to-wear" onPointerEnter={() => setHovered(item.label)}>
							<NavigationMenu.Trigger className={topLink} data-testid="mega-menu-rtw">
								<Marks hovered={hovered === item.label} active={SHOP_PATHS.some((p) => pathname.startsWith(p))} />
								Ready to Wear
								<ChevronDown
									aria-hidden="true"
									className="size-3.5 transition-transform duration-150 group-data-[state=open]:rotate-180"
								/>
							</NavigationMenu.Trigger>
							<NavigationMenu.Content className="absolute inset-x-0 top-full border-y border-[#CDB98F]/15 bg-bg/95 shadow-2 backdrop-blur-xl data-[state=closed]:animate-fade-out data-[state=open]:animate-mega-in">
								<div className="container-page grid grid-cols-12 gap-10 py-10">
									<section aria-labelledby="mega-categories" className={`col-span-3 ${column}`} style={beat(0)}>
										<h2 id="mega-categories" className="eyebrow mb-5">
											Categories
										</h2>
										{categories.data ? (
											<ul className="flex flex-col gap-3">
												{categories.data.map((c) => (
													<li key={c.slug}>
														<MenuLink
															to={categoryPath(c.slug)}
															className="group flex items-baseline justify-between gap-4 text-sm hover:text-accent"
															data-testid={`mega-menu-category-${c.slug}`}
														>
															<span className="link-underline">{c.name}</span>
															<span className="text-xs text-ink-muted">
																<span className="sr-only">(</span>
																{c.productCount}
																<span className="sr-only"> products)</span>
															</span>
														</MenuLink>
													</li>
												))}
												<li className="mt-2">
													<MenuLink
														to="/products"
														className="inline-flex items-center gap-2 text-sm font-medium hover:text-accent"
													>
														Shop everything <ArrowRight aria-hidden="true" className="size-4" />
													</MenuLink>
												</li>
											</ul>
										) : (
											<ColumnSkeleton />
										)}
									</section>

									<section
										aria-labelledby="mega-collections"
										className={`col-span-3 ${column}`}
										style={beat(1)}
									>
										<h2 id="mega-collections" className="eyebrow mb-5">
											Collections
										</h2>
										{collections.data ? (
											<ul className="flex flex-col gap-3">
												{collections.data.map((c) => (
													<li key={c.slug}>
														<MenuLink
															to={collectionPath(c.slug)}
															className="text-sm hover:text-accent"
															data-testid={`mega-menu-collection-${c.slug}`}
														>
															<span className="link-underline">{c.name}</span>
														</MenuLink>
													</li>
												))}
											</ul>
										) : (
											<ColumnSkeleton />
										)}
									</section>

									<section aria-labelledby="mega-fabric" className={`col-span-3 ${column}`} style={beat(2)}>
										<h2 id="mega-fabric" className="eyebrow mb-5">
											Featured fabric
										</h2>
										{featuredFabric ? (
											<MenuLink to={fabricPath(featuredFabric.slug)} className="group block">
												{featuredFabric.swatchImage ? (
													<ResponsiveImage
														src={featuredFabric.swatchImage}
														alt=""
														aspect="aspect-lifestyle"
														imgClassName="transition-transform duration-600 ease-out group-hover:scale-105"
													/>
												) : (
													<span
														className="block aspect-lifestyle"
														style={{ backgroundColor: featuredFabric.colorHex }}
													/>
												)}
												<span className="mt-4 block font-display text-xl">{featuredFabric.name}</span>
												<span className="mt-1 block text-xs text-ink-muted">
													{featuredFabric.mill} · {featuredFabric.composition}
												</span>
											</MenuLink>
										) : (
											<Skeleton className="aspect-lifestyle w-full" />
										)}
									</section>

									<section
										aria-labelledby="mega-mtm"
										className={`relative col-span-3 flex flex-col justify-between overflow-hidden border border-[#CDB98F]/20 bg-gradient-to-br from-surface-2 to-surface p-6 ${column}`}
										style={beat(3)}
									>
										<div>
											<h2 id="mega-mtm" className="eyebrow mb-4">
												Wholesale
											</h2>
											<p className="font-display text-2xl leading-snug">
												Every style here can be ordered in quantity, under your label.
											</p>
										</div>
										<MenuLink
											to="/quote"
											className="mt-6 inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] hover:text-accent"
										>
											Request a quote <ArrowRight aria-hidden="true" className="size-4" />
										</MenuLink>
									</section>
								</div>
							</NavigationMenu.Content>
						</NavigationMenu.Item>
					) : (
						<NavigationMenu.Item key={item.to} onPointerEnter={() => setHovered(item.label)}>
							<MenuLink to={item.to} className={topLink}>
								<Marks hovered={hovered === item.label} active={pathname.startsWith(item.to)} />
								{item.label}
							</MenuLink>
						</NavigationMenu.Item>
					),
				)}
			</NavigationMenu.List>
		</NavigationMenu.Root>
	);
}
