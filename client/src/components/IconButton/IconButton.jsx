import { forwardRef } from "react";
import { Link } from "react-router-dom";
import { cn } from "@/utils/helpers";

/**
 * @typedef {object} IconButtonProps
 * @property {string} label Read by screen readers; the icon itself is hidden from them
 * @property {import("react").ReactNode} icon
 * @property {string} [to] Renders a router Link instead of a button
 * @property {number} [count] A small number badge, e.g. items in the cart; hidden at 0
 * @property {string} [className]
 */

/**
 * A square, icon-only control with a required accessible label.
 * @type {import("react").ForwardRefExoticComponent<IconButtonProps & import("react").ButtonHTMLAttributes<HTMLButtonElement> & import("react").RefAttributes<HTMLButtonElement | HTMLAnchorElement>>}
 */
const IconButton = forwardRef(function IconButton({ label, icon, to, count, className, type = "button", ...rest }, ref) {
	const classes = cn(
		"relative inline-flex size-11 items-center justify-center text-ink transition-colors duration-150 hover:text-accent",
		className,
	);
	const fullLabel = count ? `${label} (${count})` : label;
	const content = (
		<>
			<span aria-hidden="true">{icon}</span>
			{count > 0 && (
				<span
					aria-hidden="true"
					className="absolute right-1 top-1 inline-flex min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-semibold leading-4 text-accent-ink"
				>
					{count > 99 ? "99+" : count}
				</span>
			)}
		</>
	);
	if (to) {
		return (
			<Link ref={ref} to={to} aria-label={fullLabel} className={classes} {...rest}>
				{content}
			</Link>
		);
	}
	return (
		<button ref={ref} type={type} aria-label={fullLabel} className={classes} {...rest}>
			{content}
		</button>
	);
});

export default IconButton;
