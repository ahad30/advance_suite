import { forwardRef } from "react";
import { Link } from "react-router-dom";
import { buttonClasses } from "./buttonClasses";

/**
 * @typedef {object} ButtonProps
 * @property {import("./buttonClasses").ButtonVariant} [variant]
 * @property {import("./buttonClasses").ButtonSize} [size]
 * @property {string} [to] Renders a router Link instead of a button
 * @property {boolean} [loading] Disables the button and announces it as busy
 * @property {boolean} [fullWidth]
 * @property {string} [className]
 * @property {import("react").ReactNode} children
 */

/**
 * The site's button. Pass `to` for navigation so it renders a real link.
 * @type {import("react").ForwardRefExoticComponent<ButtonProps & import("react").ButtonHTMLAttributes<HTMLButtonElement> & import("react").RefAttributes<HTMLButtonElement | HTMLAnchorElement>>}
 */
const Button = forwardRef(function Button(
	{ variant, size, to, loading = false, fullWidth, className, children, type = "button", disabled, ...rest },
	ref,
) {
	const classes = buttonClasses({ variant, size, fullWidth, className });
	if (to) {
		return (
			<Link ref={ref} to={to} className={classes} {...rest}>
				{children}
			</Link>
		);
	}
	return (
		<button
			ref={ref}
			type={type}
			className={classes}
			disabled={disabled || loading}
			aria-busy={loading || undefined}
			{...rest}
		>
			{loading && (
				<span
					aria-hidden="true"
					className="size-3 animate-spin rounded-full border border-current border-t-transparent"
				/>
			)}
			{children}
		</button>
	);
});

export default Button;
