import Button from "@/components/Button/Button";
import Reveal from "@/components/Reveal/Reveal";

const PATHS = [
	{
		key: "wholesale",
		eyebrow: "For businesses",
		title: "Wholesale and private label",
		text: "Quantities by size, your choice of cloth, your label and packaging, with a quotation you can revise before you commit.",
		points: [
			"Size and quantity matrix",
			"Fabric and colour choice",
			"Private label and packaging",
			"Samples before production",
		],
		cta: { to: "/wholesale", label: "Explore wholesale" },
		tone: "bg-surface",
	},
	{
		key: "retail",
		eyebrow: "For individuals",
		title: "Ready to wear",
		text: "Jackets, suits, trousers, shirts and accessories from the catalogue, with sizes and availability shown for each piece.",
		points: ["Search and filter by size, fit and colour", "Size guide for every garment", "Cloth details on every piece"],
		cta: { to: "/products", label: "Shop ready to wear" },
		tone: "bg-bg",
	},
];

/** The two ways to buy, side by side: wholesale first, retail second. */
export default function Pathways() {
	return (
		<section aria-label="Ways to buy" className="border-b border-line" data-testid="home-pathways">
			<div className="grid md:grid-cols-2">
				{PATHS.map((p, i) => (
					<div key={p.key} className={p.tone}>
						<Reveal
							delay={i * 0.08}
							className="container-page flex h-full flex-col py-14 md:max-w-none md:px-10 lg:px-16 lg:py-20"
						>
							<p className="eyebrow">{p.eyebrow}</p>
							<h2 className="mt-4 font-display text-display-sm font-medium">{p.title}</h2>
							<p className="mt-4 max-w-lg text-base text-ink-muted">{p.text}</p>
							<ul className="mt-6 flex flex-col gap-2 text-sm">
								{p.points.map((point) => (
									<li key={point} className="flex items-baseline gap-3">
										<span aria-hidden="true" className="h-px w-4 shrink-0 translate-y-[-0.25em] bg-brass" />
										{point}
									</li>
								))}
							</ul>
							<div className="mt-auto pt-10">
								<Button
									to={p.cta.to}
									variant={p.key === "wholesale" ? "accent" : "outline"}
									data-testid={`home-path-${p.key}`}
								>
									{p.cta.label}
								</Button>
							</div>
						</Reveal>
					</div>
				))}
			</div>
		</section>
	);
}
