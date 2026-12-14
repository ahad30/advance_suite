import { Link, useSearchParams } from "react-router-dom";
import Accordion from "@/components/Accordion/Accordion";
import Checkbox from "@/components/Checkbox/Checkbox";
import Skeleton from "@/components/Skeleton/Skeleton";
import { activeFilterCount, clearFilters, listParam, toggleListParam, withParam } from "@/utils/catalogParams";
import { SIZE_GROUPS } from "@/utils/constants";

const SIZE_ORDER = Object.values(SIZE_GROUPS).flat();

/**
 * One group of checkboxes, each showing how many products it would match.
 * @param {{ name: string, options: import("@/features/Products/productsApi").FacetOption[], selected: string[], onToggle: (value: string) => void, swatches?: boolean }} props
 */
function OptionList({ name, options, selected, onToggle, swatches = false }) {
	return (
		<ul className="flex flex-col gap-2.5 pb-2">
			{options.map((o) => (
				<li key={o.value}>
					<Checkbox
						checked={selected.includes(o.value)}
						onCheckedChange={() => onToggle(o.value)}
						disabled={o.count === 0 && !selected.includes(o.value)}
						data-testid={`filter-${name}-${o.value.replace(/\s+/g, "-")}`}
						label={
							<span className="flex items-center gap-2">
								{swatches && o.hex && (
									<span
										aria-hidden="true"
										className="size-3 rounded-full border border-line"
										style={{ backgroundColor: o.hex }}
									/>
								)}
								{o.label}
								<span className="text-xs text-ink-muted">{o.count}</span>
							</span>
						}
					/>
				</li>
			))}
		</ul>
	);
}

/**
 * The catalogue filters. Each change rewrites the URL, which the list reads, so the page never keeps a second copy.
 * @param {{ facets: import("@/features/Products/productsApi").Facets | undefined, hide?: string[] }} props
 */
export default function FilterPanel({ facets, hide = [] }) {
	const [params, setParams] = useSearchParams();
	const toggle = (key) => (value) => setParams(toggleListParam(params, key, value), { preventScrollReset: true });

	if (!facets) {
		return (
			<div className="flex flex-col gap-4" aria-hidden="true">
				{[0, 1, 2, 3].map((i) => (
					<Skeleton key={i} className="h-6 w-full" />
				))}
			</div>
		);
	}

	const sizes = [...facets.sizes].sort((a, b) => SIZE_ORDER.indexOf(a.value) - SIZE_ORDER.indexOf(b.value));
	const groups = [
		{ key: "category", title: "Category", options: facets.categories },
		{ key: "size", title: "Size", options: sizes },
		{ key: "fit", title: "Fit", options: facets.fits },
		{ key: "color", title: "Colour", options: facets.colors, swatches: true },
	].filter((g) => !hide.includes(g.key) && g.options.length > 0);
	const fabric = params.get("fabric");
	const fabricLabel = facets.fabrics.find((f) => f.value === fabric)?.label ?? fabric;

	return (
		<div data-testid="filter-panel">
			<div className="flex items-baseline justify-between border-b border-line pb-4">
				<p className="text-sm font-medium">{facets.total === 1 ? "1 piece" : `${facets.total} pieces`}</p>
				{activeFilterCount(params) > 0 && (
					<Link
						to={{ search: clearFilters(params).toString() }}
						className="link-underline text-xs"
						data-testid="filter-clear"
					>
						Clear all
					</Link>
				)}
			</div>
			{fabric && (
				<p className="flex items-baseline justify-between gap-4 border-b border-line py-4 text-sm">
					<span>
						Cloth: <span className="font-medium">{fabricLabel}</span>
					</span>
					<Link to={{ search: withParam(params, "fabric", null).toString() }} className="link-underline text-xs">
						Remove
					</Link>
				</p>
			)}
			<Accordion
				type="multiple"
				defaultValue={groups.map((g) => g.key)}
				items={groups.map((g) => ({
					value: g.key,
					title: <span className="text-sm">{g.title}</span>,
					content: (
						<OptionList
							name={g.key}
							options={g.options}
							selected={listParam(params, g.key)}
							onToggle={toggle(g.key)}
							swatches={g.swatches}
						/>
					),
				}))}
			/>
		</div>
	);
}
