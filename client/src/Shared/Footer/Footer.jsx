import { ArrowRight } from "lucide-react";
import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { buttonClasses } from "@/components/Button/buttonClasses";
import MovingBorder from "@/components/MovingBorder/MovingBorder";
import Reveal from "@/components/Reveal/Reveal";
import useMediaQuery, { REDUCED_MOTION } from "@/Hooks/useMediaQuery";
import LogoMark from "@/Shared/Navbar/LogoMark";
import { FOOTER_COLUMNS, SOCIAL_LINKS } from "@/utils/navigation";

const footLink =
	"group inline-flex items-center gap-2 text-sm text-ink-muted transition-colors duration-200 hover:text-ink focus-visible:text-ink";

/**
 * Site footer: a closing call to action (left out on the home page, which ends with its own), the link columns,
 * a giant wordmark that fills with gold as it scrolls into view, and the prototype statement.
 */
export default function Footer() {
	const year = new Date().getFullYear();
	const { pathname } = useLocation();
	const reduce = useMediaQuery(REDUCED_MOTION);
	const mark = useRef(null);
	const { scrollYProgress } = useScroll({ target: mark, offset: ["start end", "end end"] });
	const fill = useTransform(scrollYProgress, [0, 1], ["0% 100%", "100% 100%"]);

	return (
		<footer className="relative isolate mt-auto overflow-hidden border-t border-line bg-surface" data-testid="site-footer">
			<span
				aria-hidden="true"
				className="pointer-events-none absolute -top-40 left-1/2 -z-10 h-80 w-[60rem] max-w-full -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(205_185_143/0.12),transparent)]"
			/>

			{pathname !== "/" && (
				<div className="border-b border-line" data-testid="footer-cta">
					<div className="container-page flex flex-col gap-8 py-14 md:flex-row md:items-end md:justify-between md:py-20">
						<Reveal className="max-w-2xl">
							<p className="eyebrow">Wholesale and private label</p>
							<p className="mt-4 font-display text-display-sm font-medium leading-[1.05] text-balance">
								Have a collection in mind? Send the sizes, we&apos;ll come back with a quotation.
							</p>
						</Reveal>
						<Reveal delay={0.1} className="flex shrink-0 flex-wrap gap-3">
							<MovingBorder>
								<Link
									to="/quote"
									className={buttonClasses({ variant: "accent", size: "lg", className: "group" })}
									data-testid="footer-cta-quote"
								>
									Start a quote
									<ArrowRight
										aria-hidden="true"
										className="size-4 transition-transform group-hover:translate-x-1"
									/>
								</Link>
							</MovingBorder>
							<Link to="/private-label" className={buttonClasses({ variant: "outline", size: "lg" })}>
								Private label
							</Link>
						</Reveal>
					</div>
				</div>
			)}

			<div className="container-page grid gap-12 py-16 md:grid-cols-12 md:py-20">
				<Reveal className="md:col-span-4">
					<Link to="/" className="inline-flex items-center gap-3">
						<LogoMark />
						<span className="font-display text-3xl font-medium">Advance Suite</span>
					</Link>
					<p className="mt-5 max-w-xs text-sm leading-relaxed text-ink-muted">
						Wholesale and private-label tailoring for retailers, uniform programmes and events, with a ready-to-wear
						line alongside.
					</p>
					{SOCIAL_LINKS.length > 0 && (
						<ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2" aria-label="Social media">
							{SOCIAL_LINKS.map((s) => (
								<li key={s.label}>
									<a href={s.href} target="_blank" rel="noopener noreferrer" className="link-underline text-sm">
										{s.label}
										<span className="sr-only"> (opens in a new tab)</span>
									</a>
								</li>
							))}
						</ul>
					)}
				</Reveal>
				{FOOTER_COLUMNS.map((col, i) => (
					<Reveal key={col.title} delay={0.08 * (i + 1)} className="md:col-span-2 md:last:col-span-4">
						<nav aria-label={col.title}>
							<h2 className="eyebrow mb-5">{col.title}</h2>
							<ul className="flex flex-col gap-3">
								{col.links.map((l) => (
									<li key={l.to}>
										<Link to={l.to} className={footLink}>
											<span
												aria-hidden="true"
												className="h-px w-0 bg-[#CDB98F] transition-[width] duration-300 group-hover:w-3 group-focus-visible:w-3"
											/>
											{l.label}
										</Link>
									</li>
								))}
							</ul>
						</nav>
					</Reveal>
				))}
			</div>

			<div
				ref={mark}
				aria-hidden="true"
				className="container-page select-none overflow-hidden"
				data-testid="footer-wordmark"
			>
				<motion.p
					className="footer-wordmark whitespace-nowrap text-center font-display font-medium leading-[0.8] tracking-[-0.02em]"
					style={reduce ? { backgroundSize: "100% 100%" } : { backgroundSize: fill }}
				>
					Advance Suite
				</motion.p>
			</div>

			<div className="border-t border-line">
				<div className="container-page flex flex-col gap-2 py-6 pr-20 text-xs text-ink-muted sm:flex-row sm:items-center sm:gap-8">
					<p>© {year} Advance Suite</p>
					<p>An independent SaihanLabs demonstration prototype. Products, prices and records are fictional.</p>
				</div>
			</div>
		</footer>
	);
}
