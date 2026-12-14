import { Menu } from "lucide-react";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useLocation } from "react-router-dom";
import Accordion from "@/components/Accordion/Accordion";
import Drawer from "@/components/Drawer/Drawer";
import IconButton from "@/components/IconButton/IconButton";
import { useGetCategoriesQuery, useGetCollectionsQuery } from "@/features/Catalog/catalogApi";
import { selectMobileMenuOpen, setMobileMenuOpen } from "@/features/UI/uiSlice";
import { categoryPath, collectionPath, PRIMARY_LINKS } from "@/utils/navigation";

const [wholesale, ...otherLinks] = PRIMARY_LINKS;

const subLink = "flex items-baseline justify-between py-2 text-base text-ink hover:text-accent";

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
		>
			<nav aria-label="Main" className="px-6 pb-10">
				<Link
					to={wholesale.to}
					className="block border-b border-line py-5 text-sm font-medium uppercase tracking-[0.12em] hover:text-accent"
				>
					{wholesale.label}
				</Link>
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
				<ul className="mt-2">
					{otherLinks.map((l) => (
						<li key={l.to} className="border-b border-line">
							<Link
								to={l.to}
								className="block py-5 text-sm font-medium uppercase tracking-[0.12em] hover:text-accent"
							>
								{l.label}
							</Link>
						</li>
					))}
				</ul>
			</nav>
		</Drawer>
	);
}
