/** Colours, fonts and motion come from CSS variables in src/index.css, so a dark theme only swaps variables. */
const v = (name) => `rgb(var(--color-${name}) / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
export default {
	content: ["./index.html", "./src/**/*.{js,jsx}"],
	darkMode: ["selector", '[data-theme="dark"]'],
	theme: {
		screens: { sm: "640px", md: "768px", lg: "1024px", xl: "1280px", "2xl": "1536px" },
		extend: {
			colors: {
				bg: v("bg"),
				surface: v("surface"),
				"surface-2": v("surface-2"),
				ink: v("ink"),
				"ink-muted": v("ink-muted"),
				line: v("line"),
				accent: v("accent"),
				"accent-ink": v("accent-ink"),
				brass: v("brass"),
				sale: v("sale"),
				success: v("success"),
				warning: v("warning"),
				danger: v("danger"),
				//? dark surfaces that stay dark in either palette: bars, toasts, tooltips, and navy sections
				panel: v("panel"),
				night: v("night"),
			},
			fontFamily: {
				display: ["var(--font-display)"],
				sans: ["var(--font-sans)"],
			},
			fontSize: {
				"2xs": ["0.75rem", { lineHeight: "1rem", letterSpacing: "0.18em" }],
				"display-sm": ["clamp(2.25rem, 1.8rem + 1.6vw, 3rem)", { lineHeight: "1.05" }],
				"display-md": ["clamp(3rem, 2.2rem + 2.8vw, 4rem)", { lineHeight: "1.02" }],
				"display-lg": ["clamp(3.5rem, 2.4rem + 4vw, 5.25rem)", { lineHeight: "1" }],
			},
			borderRadius: { sm: "2px", DEFAULT: "4px" },
			boxShadow: {
				1: "0 1px 2px rgb(0 0 0 / 0.35)",
				2: "0 18px 40px -14px rgb(0 0 0 / 0.65)",
			},
			transitionTimingFunction: { out: "cubic-bezier(.22,1,.36,1)" },
			transitionDuration: { 150: "150ms", 300: "300ms", 600: "600ms" },
			maxWidth: { container: "1440px" },
			aspectRatio: { product: "4 / 5", lifestyle: "3 / 2", hero: "16 / 9" },
			//? Radix sets data-state="open" | "closed" and waits for these exit animations before unmounting
			keyframes: {
				"fade-in": { from: { opacity: "0" }, to: { opacity: "1" } },
				"fade-out": { from: { opacity: "1" }, to: { opacity: "0" } },
				"rise-in": { from: { opacity: "0", transform: "translateY(8px)" }, to: { opacity: "1", transform: "none" } },
				"sink-out": { from: { opacity: "1", transform: "none" }, to: { opacity: "0", transform: "translateY(8px)" } },
				"slide-in-right": { from: { transform: "translateX(100%)" }, to: { transform: "none" } },
				"slide-out-right": { from: { transform: "none" }, to: { transform: "translateX(100%)" } },
				"slide-in-left": { from: { transform: "translateX(-100%)" }, to: { transform: "none" } },
				"slide-out-left": { from: { transform: "none" }, to: { transform: "translateX(-100%)" } },
				"mega-in": {
					from: { opacity: "0", clipPath: "inset(0 0 100% 0)", transform: "translateY(-6px)" },
					to: { opacity: "1", clipPath: "inset(0 0 0 0)", transform: "none" },
				},
				"stagger-rise": {
					from: { opacity: "0", transform: "translateY(16px)" },
					to: { opacity: "1", transform: "none" },
				},
			},
			animation: {
				"fade-in": "fade-in 300ms cubic-bezier(.22,1,.36,1)",
				"fade-out": "fade-out 200ms ease-in",
				"rise-in": "rise-in 300ms cubic-bezier(.22,1,.36,1)",
				"sink-out": "sink-out 200ms ease-in",
				"slide-in-right": "slide-in-right 300ms cubic-bezier(.22,1,.36,1)",
				"slide-out-right": "slide-out-right 250ms ease-in",
				"slide-in-left": "slide-in-left 300ms cubic-bezier(.22,1,.36,1)",
				"slide-out-left": "slide-out-left 250ms ease-in",
				"mega-in": "mega-in 450ms cubic-bezier(.22,1,.36,1)",
				"stagger-rise": "stagger-rise 600ms cubic-bezier(.22,1,.36,1) both",
			},
		},
	},
	plugins: [],
};
