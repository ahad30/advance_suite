import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import MaskReveal from "@/components/MaskReveal/MaskReveal";
import { FINAL_ENTRANCES } from "@/content/homeContent";
import ArchitectureBackdrop from "./hero/ArchitectureBackdrop";
import FinalLamp from "./parts/FinalLamp";

/** The closing invitation: four quiet ways to begin, wholesale first. */
export default function FinalInvitation() {
	return (
		<section
			aria-labelledby="home-final"
			className="relative isolate overflow-hidden border-t border-[#CDB98F]/15 bg-[#0E1424] text-[#F3EEE4]"
			data-testid="home-final"
		>
			<ArchitectureBackdrop tone="night" className="absolute inset-0 -z-10 size-full opacity-35" />
			<FinalLamp />
			<div className="container-page grid gap-12 py-20 lg:grid-cols-12 lg:gap-16 lg:py-28">
				<div className="lg:col-span-5">
					<p className="text-2xs uppercase tracking-[0.2em] text-[#CDB98F]">Begin</p>
					<h2 id="home-final" className="mt-4 font-display text-display-md font-medium leading-[1.02] text-balance">
						<MaskReveal>Let&apos;s Create Something Exceptional.</MaskReveal>
					</h2>
					<p className="mt-6 max-w-sm text-base text-[#F3EEE4]/70">
						A collection, a label, a cloth to hold or a single suit. Start wherever suits you.
					</p>
				</div>
				<ul className="border-t border-white/15 lg:col-span-6 lg:col-start-7">
					{FINAL_ENTRANCES.map((e, i) => (
						<li key={e.key} className="border-b border-white/15">
							<Link
								to={e.to}
								className="group flex items-center gap-6 py-6 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#CDB98F]"
								data-testid={`home-final-${e.key}`}
							>
								<span className="w-8 shrink-0 font-display text-lg text-[#CDB98F]" aria-hidden="true">
									{String(i + 1).padStart(2, "0")}
								</span>
								<span className="flex-1">
									<span className="block font-display text-2xl leading-tight sm:text-3xl">{e.label}</span>
									<span className="mt-1 block text-sm text-[#F3EEE4]/60">{e.text}</span>
								</span>
								<ArrowRight
									aria-hidden="true"
									className="size-5 shrink-0 transition-transform duration-200 group-hover:translate-x-1.5"
								/>
							</Link>
						</li>
					))}
				</ul>
			</div>
		</section>
	);
}
