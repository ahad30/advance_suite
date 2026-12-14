import { Link } from "react-router-dom";
import Button from "@/components/Button/Button";
import ResponsiveImage from "@/components/ResponsiveImage/ResponsiveImage";
import Reveal from "@/components/Reveal/Reveal";
import SectionHeading from "@/components/SectionHeading/SectionHeading";
import Skeleton from "@/components/Skeleton/Skeleton";
import { FABRIC_PREVIEW_PARAMS, useGetFabricsQuery } from "@/features/Catalog/catalogApi";
import { fabricPath } from "@/utils/navigation";

const SHOWN = 6;

/** Six cloths from the fabric library, most-used first, each with its swatch, mill and weight. Hidden if none load. */
export default function FabricShowcase() {
	const { data, isLoading, isError } = useGetFabricsQuery(FABRIC_PREVIEW_PARAMS);
	if (isError || (data && data.rows.length === 0)) return null;
	const fabrics = [...(data?.rows ?? [])].sort((a, b) => b.productCount - a.productCount).slice(0, SHOWN);

	return (
		<section aria-labelledby="home-fabrics" className="bg-surface section-y" aria-busy={isLoading}>
			<div className="container-page">
				<SectionHeading
					id="home-fabrics"
					eyebrow="The cloth"
					title="From the fabric library"
					description="Every garment, wholesale or ready to wear, starts with the cloth. These are the most used in the catalogue."
					action={
						<Button to="/fabrics" variant="link">
							Explore all fabrics
						</Button>
					}
				/>
				<ul className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6 lg:grid-cols-6">
					{isLoading
						? Array.from({ length: SHOWN }, (_, i) => (
								<li key={i}>
									<Skeleton className="aspect-square w-full" />
									<Skeleton className="mt-3 h-4 w-24" />
								</li>
							))
						: fabrics.map((f, i) => (
								<li key={f.slug}>
									<Reveal delay={i * 0.05}>
										<Link
											to={fabricPath(f.slug)}
											className="group block"
											data-testid={`home-fabric-${f.slug}`}
										>
											{f.swatchImage ? (
												<ResponsiveImage
													src={f.swatchImage}
													alt=""
													aspect="aspect-square"
													imgClassName="transition-transform duration-600 ease-out group-hover:scale-105"
												/>
											) : (
												<span className="block aspect-square" style={{ backgroundColor: f.colorHex }} />
											)}
											<span className="mt-3 block text-sm font-medium">{f.name}</span>
											<span className="mt-1 block text-xs text-ink-muted">
												{f.mill} · {f.weightGsm} g/m²
											</span>
										</Link>
									</Reveal>
								</li>
							))}
				</ul>
			</div>
		</section>
	);
}
