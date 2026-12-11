import { RotateCcw, Ruler, Scissors, Truck } from "lucide-react";
import { useGetPublicSettingsQuery } from "@/features/Content/contentApi";
import { formatMoney } from "@/utils/formatters";

/** Four promises, the free-shipping one reading its threshold from the shop settings. */
export default function TrustBadges() {
	const { data } = useGetPublicSettingsQuery();
	const badges = [
		{ icon: Scissors, title: "Finished by hand", text: "Buttonholes, collars and hems sewn by tailors." },
		{ icon: Ruler, title: "Free alterations", text: "Your first alteration on every jacket is on us." },
		{ icon: RotateCcw, title: "Easy returns", text: "Unworn pieces back within 30 days." },
		{
			icon: Truck,
			title: "Free shipping",
			text: data ? `On orders over ${formatMoney(data.freeShippingThreshold, data.currency)}.` : "On larger orders.",
		},
	];
	return (
		<section aria-label="Our promises" className="border-t border-line" data-testid="home-trust">
			<ul className="container-page grid grid-cols-1 gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
				{badges.map(({ icon: Icon, title, text }) => (
					<li key={title} className="flex gap-4">
						<Icon aria-hidden="true" className="size-6 shrink-0 text-brass" strokeWidth={1.5} />
						<span>
							<span className="block text-sm font-medium">{title}</span>
							<span className="mt-1 block text-sm text-ink-muted">{text}</span>
						</span>
					</li>
				))}
			</ul>
		</section>
	);
}
