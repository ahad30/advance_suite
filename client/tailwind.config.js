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
				success: v("success"),
				warning: v("warning"),
				danger: v("danger"),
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
				1: "0 1px 2px rgb(30 28 26 / 0.06)",
				2: "0 12px 32px -12px rgb(30 28 26 / 0.25)",
			},
			transitionTimingFunction: { out: "cubic-bezier(.22,1,.36,1)" },
			transitionDuration: { 150: "150ms", 300: "300ms", 600: "600ms" },
			maxWidth: { container: "1440px" },
			aspectRatio: { product: "4 / 5", lifestyle: "3 / 2", hero: "16 / 9" },
		},
	},
	plugins: [],
};
