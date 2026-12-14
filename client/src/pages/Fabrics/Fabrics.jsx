import { GitCompare, Heart, X } from "lucide-react";
import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import Button from "@/components/Button/Button";
import EmptyState from "@/components/EmptyState/EmptyState";
import Modal from "@/components/Modal/Modal";
import ResponsiveImage from "@/components/ResponsiveImage/ResponsiveImage";
import Skeleton from "@/components/Skeleton/Skeleton";
import { useGetFabricsQuery } from "@/features/Catalog/catalogApi";
import { selectDraft, setRequestType, toggleSample } from "@/features/Wholesale/quoteSlice";
import useLocalStorageState from "@/Hooks/useLocalStorageState";
import PageHeader from "@/Shared/PageHeader/PageHeader";
import {
	COLOUR_FAMILIES,
	colourFamily,
	FAVOURITE_FABRICS_KEY,
	FIBRES,
	filterFabrics,
	MAX_COMPARE,
	readFabricFilters,
	suitabilityOf,
} from "@/utils/fabricFacets";
import { cn } from "@/utils/helpers";
import { fabricPath } from "@/utils/navigation";

//? the library is small (under 50 cloths), so it loads in one request and filters in the browser
const LIBRARY_PARAMS = { limit: 48 };
const COLOUR_DOTS = {
	navy: "#1F2A44",
	grey: "#6B6E73",
	black: "#16161A",
	brown: "#8A6A4A",
	green: "#4F5B3A",
	red: "#6B1F2A",
	light: "#EDE7DA",
};
const slugify = (s) => s.toLowerCase().replace(/[^a-z]+/g, "-");

/** A row of filter chips that writes one URL parameter. */
function ChipRow({ label, name, options, value, onPick, dots }) {
	return (
		<div className="flex flex-wrap items-center gap-2" role="group" aria-label={label}>
			<span className="w-16 shrink-0 text-xs uppercase tracking-[0.12em] text-ink-muted">{label}</span>
			{options.map((o) => {
				const active = o.key === value;
				return (
					<button
						key={o.key}
						type="button"
						aria-pressed={active}
						onClick={() => onPick(name, active ? null : o.key)}
						className={cn(
							"flex h-9 items-center gap-2 border px-3 text-xs transition-colors",
							active ? "border-ink bg-ink text-bg" : "border-line hover:border-ink",
						)}
						data-testid={`fabrics-${name}-${slugify(o.key)}`}
					>
						{dots && (
							<span
								aria-hidden="true"
								className="size-3 rounded-full border border-black/15"
								style={{ background: dots[o.key] }}
							/>
						)}
						{o.label}
					</button>
				);
			})}
		</div>
	);
}

/** The fabric library: every cloth with its swatch, filters by season, colour and fibre, favourites and side-by-side comparison. */
export default function Fabrics() {
	const dispatch = useDispatch();
	const navigate = useNavigate();
	const draft = useSelector(selectDraft);
	const { data, isLoading, isError, refetch } = useGetFabricsQuery(LIBRARY_PARAMS);
	const [params, setParams] = useSearchParams();
	const [favourites, setFavourites] = useLocalStorageState(FAVOURITE_FABRICS_KEY, []);
	const [compare, setCompare] = useState(/** @type {string[]} */ ([]));
	const [compareOpen, setCompareOpen] = useState(false);
	const saved = Array.isArray(favourites) ? favourites.filter((s) => typeof s === "string") : [];
	const seasons = data?.meta.options.seasons ?? [];
	const filters = readFabricFilters(params, seasons);
	const all = data?.rows ?? [];
	const fabrics = filterFabrics(all, filters, saved);
	const comparing = compare.map((slug) => all.find((f) => f.slug === slug)).filter(Boolean);
	const anyFilter = filters.season || filters.colour || filters.fibre || filters.saved;

	const pick = (name, value) => {
		const next = new URLSearchParams(params);
		if (value) next.set(name, value);
		else next.delete(name);
		setParams(next, { preventScrollReset: true, replace: true });
	};
	const toggleFavourite = (slug) => setFavourites(saved.includes(slug) ? saved.filter((s) => s !== slug) : [...saved, slug]);
	const toggleCompare = (slug) =>
		setCompare((c) => (c.includes(slug) ? c.filter((s) => s !== slug) : c.length >= MAX_COMPARE ? c : [...c, slug]));
	const requestSamples = (slugs) => {
		dispatch(setRequestType("samples"));
		slugs.filter((s) => !draft.samples.includes(s)).forEach((s) => dispatch(toggleSample(s)));
		navigate("/quote");
	};

	return (
		<>
			<Helmet>
				<title>Fabric library | Advance Suite</title>
				<meta
					name="description"
					content="The cloths behind every garment: composition, weight, weave and season, with filters, favourites and comparison."
				/>
			</Helmet>
			<PageHeader
				crumbs={[{ label: "Fabrics" }]}
				eyebrow="Fabric library"
				title="The cloth behind every garment."
				intro="Filter by colour, fibre and season, keep favourites, compare up to three cloths and ask for samples. Mills and origins are demonstration data."
			/>
			<div className={cn("container-page py-10 lg:py-14", comparing.length > 0 && "pb-32")}>
				<div className="space-y-3 border-b border-line pb-6" data-testid="fabrics-filters">
					{seasons.length > 0 && (
						<ChipRow
							label="Season"
							name="season"
							options={seasons.map((s) => ({ key: s, label: s }))}
							value={filters.season}
							onPick={pick}
						/>
					)}
					<ChipRow
						label="Colour"
						name="colour"
						options={COLOUR_FAMILIES}
						value={filters.colour}
						onPick={pick}
						dots={COLOUR_DOTS}
					/>
					<ChipRow label="Fibre" name="fibre" options={FIBRES} value={filters.fibre} onPick={pick} />
					<div className="flex flex-wrap items-center justify-between gap-3 pt-2">
						<button
							type="button"
							aria-pressed={filters.saved}
							onClick={() => pick("saved", filters.saved ? null : "1")}
							className={cn(
								"flex h-9 items-center gap-2 border px-3 text-xs transition-colors",
								filters.saved ? "border-ink bg-ink text-bg" : "border-line hover:border-ink",
							)}
							data-testid="fabrics-saved-only"
						>
							<Heart className={cn("size-3.5", filters.saved && "fill-current")} aria-hidden="true" /> Favourites (
							{saved.length})
						</button>
						<p className="text-xs text-ink-muted" aria-live="polite" data-testid="fabrics-count">
							{isLoading ? "Loading…" : `${fabrics.length} of ${all.length} cloths`}
							{anyFilter && (
								<button
									type="button"
									onClick={() => setParams({}, { preventScrollReset: true, replace: true })}
									className="ml-3 underline underline-offset-4 hover:text-ink"
									data-testid="fabrics-clear-filters"
								>
									Clear filters
								</button>
							)}
						</p>
					</div>
				</div>

				{isError ? (
					<EmptyState
						className="mt-10"
						title="The fabric library could not be loaded"
						action={
							<Button variant="outline" onClick={refetch}>
								Try again
							</Button>
						}
					/>
				) : !isLoading && fabrics.length === 0 ? (
					<EmptyState
						className="mt-10"
						title={filters.saved && !saved.length ? "No favourites yet" : "No cloth matches these filters"}
						description={
							filters.saved && !saved.length
								? "Tap the heart on any cloth to keep it here."
								: "Try removing a filter."
						}
						action={
							<Button variant="outline" onClick={() => setParams({}, { replace: true })}>
								Show every cloth
							</Button>
						}
					/>
				) : (
					<ul
						className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 md:gap-x-6 lg:grid-cols-4"
						data-testid="fabrics-grid"
					>
						{isLoading
							? Array.from({ length: 8 }, (_, i) => (
									<li key={i} aria-hidden="true">
										<Skeleton className="aspect-square w-full" />
										<Skeleton className="mt-3 h-4 w-2/3" />
									</li>
								))
							: fabrics.map((f) => {
									const fav = saved.includes(f.slug);
									const inCompare = compare.includes(f.slug);
									const suits = suitabilityOf(f);
									return (
										<li key={f.slug} className="relative" data-colour={colourFamily(f.colorHex)}>
											<Link
												to={fabricPath(f.slug)}
												className="group block"
												data-testid={`fabric-${f.slug}`}
											>
												{f.swatchImage ? (
													<ResponsiveImage
														src={f.swatchImage}
														alt=""
														aspect="aspect-square"
														imgClassName="transition-transform duration-600 ease-out group-hover:scale-105"
													/>
												) : (
													<span
														className="block aspect-square"
														style={{ backgroundColor: f.colorHex }}
													/>
												)}
												<span className="mt-3 block font-display text-xl">{f.name}</span>
												<span className="mt-1 block text-xs text-ink-muted">
													{f.composition} · {f.weightGsm} g/m²
												</span>
												<span className="mt-0.5 block text-xs text-ink-muted">
													{f.weave} · {f.season}
												</span>
											</Link>
											<p className="mt-2 flex flex-wrap gap-1">
												{suits.categories.slice(0, 2).map((c) => (
													<span
														key={c.slug}
														className="border border-line px-1.5 py-0.5 text-[10px] uppercase tracking-[0.1em] text-ink-muted"
													>
														{c.label}
													</span>
												))}
											</p>
											<div className="absolute right-2 top-2 flex flex-col gap-2">
												<button
													type="button"
													aria-pressed={fav}
													aria-label={
														fav ? `Remove ${f.name} from favourites` : `Add ${f.name} to favourites`
													}
													onClick={() => toggleFavourite(f.slug)}
													className="grid size-9 place-items-center bg-bg/90 backdrop-blur transition-colors hover:bg-bg"
													data-testid={`fabric-fav-${f.slug}`}
												>
													<Heart
														className={cn("size-4", fav && "fill-danger text-danger")}
														aria-hidden="true"
													/>
												</button>
												<button
													type="button"
													aria-pressed={inCompare}
													aria-label={
														inCompare ? `Remove ${f.name} from comparison` : `Compare ${f.name}`
													}
													disabled={!inCompare && compare.length >= MAX_COMPARE}
													onClick={() => toggleCompare(f.slug)}
													className={cn(
														"grid size-9 place-items-center backdrop-blur transition-colors disabled:opacity-40",
														inCompare ? "bg-ink text-bg" : "bg-bg/90 hover:bg-bg",
													)}
													data-testid={`fabric-compare-${f.slug}`}
												>
													<GitCompare className="size-4" aria-hidden="true" />
												</button>
											</div>
										</li>
									);
								})}
					</ul>
				)}
			</div>

			{comparing.length > 0 && (
				<div
					className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-bg/95 backdrop-blur"
					data-testid="fabrics-compare-tray"
					data-bottom-bar="always"
				>
					<div className="container-page flex flex-wrap items-center gap-3 py-3">
						<ul className="flex min-w-0 flex-1 gap-2">
							{comparing.map((f) => (
								<li
									key={f.slug}
									className="flex min-w-0 items-center gap-2 border border-line py-1 pl-1 pr-2 text-xs"
								>
									<span
										aria-hidden="true"
										className="size-7 shrink-0 bg-cover"
										style={{
											backgroundImage: f.swatchImage ? `url(${f.swatchImage})` : undefined,
											backgroundColor: f.colorHex,
										}}
									/>
									<span className="hidden truncate sm:inline">{f.name}</span>
									<button
										type="button"
										onClick={() => toggleCompare(f.slug)}
										aria-label={`Remove ${f.name} from comparison`}
										className="text-ink-muted hover:text-ink"
									>
										<X className="size-3.5" aria-hidden="true" />
									</button>
								</li>
							))}
						</ul>
						<span className="hidden text-xs text-ink-muted md:inline">
							{comparing.length} of {MAX_COMPARE}
						</span>
						<Modal
							title="Compare cloths"
							description="Recorded specifications side by side. Suitability is a suggestion from weave and weight."
							open={compareOpen}
							onOpenChange={setCompareOpen}
							size="lg"
							trigger={
								<Button size="sm" disabled={comparing.length < 2} data-testid="fabrics-compare-open">
									Compare {comparing.length}
								</Button>
							}
							data-testid="fabrics-compare-dialog"
						>
							<div className="mt-6 overflow-x-auto">
								<table className="w-full min-w-[480px] text-left text-sm" data-testid="fabrics-compare-table">
									<thead>
										<tr>
											<th scope="col" className="w-28 pb-4" />
											{comparing.map((f) => (
												<th key={f.slug} scope="col" className="pb-4 pr-4 align-top font-normal">
													<span
														className="mb-2 block aspect-[4/3] w-full bg-cover"
														style={{
															backgroundImage: f.swatchImage ? `url(${f.swatchImage})` : undefined,
															backgroundColor: f.colorHex,
														}}
													/>
													<span className="font-display text-lg">{f.name}</span>
												</th>
											))}
										</tr>
									</thead>
									<tbody className="divide-y divide-line">
										{[
											["Composition", (f) => f.composition],
											["Weight", (f) => `${f.weightGsm} g/m²`],
											["Weave", (f) => f.weave],
											["Season", (f) => f.season],
											["Mill", (f) => `${f.mill}, ${f.origin}`],
											[
												"Suits",
												(f) =>
													suitabilityOf(f)
														.categories.map((c) => c.label)
														.join(", "),
											],
										].map(([label, get]) => (
											<tr key={label}>
												<th scope="row" className="py-2.5 pr-4 align-top font-normal text-ink-muted">
													{label}
												</th>
												{comparing.map((f) => (
													<td key={f.slug} className="py-2.5 pr-4 align-top">
														{get(f)}
													</td>
												))}
											</tr>
										))}
									</tbody>
								</table>
							</div>
							<div className="mt-6 flex flex-wrap justify-end gap-3">
								<Button
									variant="outline"
									onClick={() => requestSamples(compare)}
									data-testid="fabrics-compare-samples"
								>
									Request samples of these
								</Button>
								<Button variant="ghost" onClick={() => setCompareOpen(false)}>
									Close
								</Button>
							</div>
						</Modal>
						<Button size="sm" variant="ghost" onClick={() => setCompare([])} data-testid="fabrics-compare-clear">
							Clear
						</Button>
					</div>
				</div>
			)}
		</>
	);
}
