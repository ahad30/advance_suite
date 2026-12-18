import { ArrowRight, Menu } from "lucide-react";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useLocation } from "react-router-dom";
import Accordion from "@/components/Accordion/Accordion";
import { buttonClasses } from "@/components/Button/buttonClasses";
import Drawer from "@/components/Drawer/Drawer";
import IconButton from "@/components/IconButton/IconButton";
import { useGetCategoriesQuery, useGetCollectionsQuery } from "@/features/Catalog/catalogApi";
import { selectMobileMenuOpen, setMobileMenuOpen } from "@/features/UI/uiSlice";
import { categoryPath, collectionPath, PRIMARY_LINKS } from "@/utils/navigation";

const [wholesale, ...otherLinks] = PRIMARY_LINKS;

const subLink = "flex items-baseline justify-between py-2 text-base text-ink hover:text-accent";
const bigLink =
	"group flex items-center justify-between py-5 font-display text-3xl leading-none text-ink transition-colors hover:text-accent";
const rise = "motion-safe:animate-stagger-rise";
const beat = (/** @type {number} */ i) => ({ animationDelay: `${120 + i * 60}ms` });
const arrow = (
	<ArrowRight
		aria-hidden="true"
		className="size-5 -translate-x-2 text-[#CDB98F] opacity-0 transition duration-300 group-hover:translate-x-0 group-hover:opacity-100"
	/>
);

/** The menu button and slide-in panel used below the desktop breakpoint. Closes itself whenever the page changes. */
export default function MobileMenu() {
	const open = useSelector(selectMobileMenuOpen);
	const dispatch = useDispatch();
	const { pathname, search } = useLocation();
	const categories = useGetCategoriesQuery();
	const collections = useGetCollectionsQuery();

	useEffect(() => {
		dispatch(setMobileMenuOpen(false));
	}, [pathname, search, dispatch]);

	return (
		<Drawer
			title="Menu"
			hideTitle
			side="left"
			size="full"
			open={open}
			onOpenChange={(next) => dispatch(setMobileMenuOpen(next))}
			trigger={
				<IconButton
					label="Open menu"
					icon={<Menu className="size-5" />}
					className="lg:hidden"
					data-testid="mobile-menu-open"
				/>
			}
			data-testid="mobile-menu"
			footer={
				<div className={rise} style={beat(otherLinks.length + 3)}>
					<Link
						to="/quote"
						className={buttonClasses({ variant: "accent", size: "lg", fullWidth: true })}
						data-testid="mobile-menu-quote"
					>
						Request a wholesale quote <ArrowRight aria-hidden="true" className="size-4" />
					</Link>
					<p className="mt-4 text-center text-xs text-ink-muted">An independent SaihanLabs demonstration prototype.</p>
				</div>
			}
		>
			<span
				aria-hidden="true"
				className="pointer-events-none absolute -right-24 top-10 -z-10 size-80 rounded-full bg-[radial-gradient(closest-side,rgb(205_185_143/0.14),transparent)]"
			/>
			<nav aria-label="Main" className="px-6 pb-10">
				<p className={`eyebrow pb-2 pt-2 ${rise}`} style={beat(0)}>
					Menu
				</p>
				<div className={`border-b border-line ${rise}`} style={beat(1)}>
					<Link to={wholesale.to} className={bigLink}>
						{wholesale.label}
						{arrow}
					</Link>
				</div>
				<div className={rise} style={beat(2)}>
					<Accordion
						items={[
							{
								value: "ready-to-wear",
								title: "Ready to Wear",
								content: (
									<ul>
										<li>
											<Link to="/products" className={subLink}>
												All ready to wear
											</Link>
										</li>
										{(categories.data ?? []).map((c) => (
											<li key={c.slug}>
												<Link to={categoryPath(c.slug)} className={subLink}>
													{c.name}
													<span className="text-xs text-ink-muted">{c.productCount}</span>
												</Link>
											</li>
										))}
									</ul>
								),
							},
							{
								value: "collections",
								title: "Collections",
								content: (
									<ul>
										{(collections.data ?? []).map((c) => (
											<li key={c.slug}>
												<Link to={collectionPath(c.slug)} className={subLink}>
													{c.name}
												</Link>
											</li>
										))}
									</ul>
								),
							},
						]}
					/>
				</div>
				<ul className="mt-2">
					{otherLinks.map((l, i) => (
						<li key={l.to} className={`border-b border-line ${rise}`} style={beat(i + 3)}>
							<Link to={l.to} className={bigLink}>
								{l.label}
								{arrow}
							</Link>
						</li>
					))}
				</ul>
			</nav>
		</Drawer>
	);
}
