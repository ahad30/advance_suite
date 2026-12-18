import { cn } from "@/utils/helpers";

/** @typedef {"primary" | "accent" | "light" | "paper" | "outline" | "inverse" | "ghost" | "link"} ButtonVariant */
/** @typedef {"sm" | "md" | "lg"} ButtonSize */

const VARIANTS = {
	primary: "bg-ink text-bg hover:bg-accent",
	accent: "bg-accent text-accent-ink hover:bg-ink hover:text-bg",
	//? light and inverse sit on dark photographs and navy sections, so their colours are fixed, not themed
	light: "bg-[#F3EEE4] text-[#0C0E14] hover:bg-[#CDB98F]",
	paper: "bg-[#1E1C1A] text-[#F3EEE4] hover:bg-[#0E1424]",
	outline: "border border-ink text-ink hover:bg-ink hover:text-bg",
	inverse: "border border-[#F3EEE4] text-[#F3EEE4] hover:bg-[#F3EEE4] hover:text-[#0C0E14]",
	ghost: "text-ink hover:bg-surface-2",
	link: "link-underline px-0 text-ink",
};

const SIZES = {
	sm: "h-9 px-4 text-xs",
	md: "h-11 px-6 text-xs",
	lg: "h-14 px-10 text-sm",
};

/**
 * Button styling, for elements that must look like a button but cannot be <Button> (e.g. a Radix trigger).
 * @param {{ variant?: ButtonVariant, size?: ButtonSize, fullWidth?: boolean, className?: string }} [options]
 * @returns {string}
 */
export const buttonClasses = ({ variant = "primary", size = "md", fullWidth = false, className } = {}) =>
	cn(
		"inline-flex items-center justify-center gap-2 font-medium uppercase tracking-[0.14em] transition-colors duration-150 ease-out disabled:cursor-not-allowed disabled:opacity-50",
		VARIANTS[variant],
		variant !== "link" && SIZES[size],
		fullWidth && "w-full",
		className,
	);
