import { SlidersHorizontal } from "lucide-react";
import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { useLocation, useParams, useSearchParams } from "react-router-dom";
import Button from "@/components/Button/Button";
import Drawer from "@/components/Drawer/Drawer";
import EmptyState from "@/components/EmptyState/EmptyState";
import Input from "@/components/Input/Input";
import Paginator from "@/components/Paginator/Paginator";
import ProductCard from "@/components/ProductCard/ProductCard";
import Select from "@/components/Select/Select";
import Skeleton from "@/components/Skeleton/Skeleton";
import { useGetCategoriesQuery, useGetCollectionQuery } from "@/features/Catalog/catalogApi";
import { useGetProductFacetsQuery, useGetProductsQuery } from "@/features/Products/productsApi";
import { NotFound } from "@/Shared/ErrorPage/ErrorPage";
import PageHeader from "@/Shared/PageHeader/PageHeader";
import { activeFilterCount, clearFilters, facetQuery, PRODUCTS_PER_PAGE, productQuery, withParam } from "@/utils/catalogParams";
import { DEFAULT_SORT, MIN_SEARCH_LENGTH, SORT_OPTIONS } from "@/utils/constants";
import FilterPanel from "./FilterPanel";

/** Works out the page heading from the route: a category, a collection, a search or the whole line. */
function useListingContext() {
	const { slug } = useParams();
	const [params] = useSearchParams();
	const isCollection = useLocation().pathname.startsWith("/collections/");
	const categories = useGetCategoriesQuery(undefined, { skip: !slug || isCollection });
	const collection = useGetCollectionQuery(slug, { skip: !slug || !isCollection });

	if (slug && isCollection) {
		return {
			fixed: { collection: slug },
			missing: collection.isError,
			title: collection.data?.name,
			intro: collection.data?.description,
			crumbs: [{ label: "Ready to wear", to: "/products" }, { label: collection.data?.name ?? "Collection" }],
		};
	}
	if (slug) {
		const category = categories.data?.find((c) => c.slug === slug);
		return {
			fixed: { category: slug },
			missing: categories.isSuccess && !category,
			title: category?.name,
			intro: category?.description,
			crumbs: [{ label: "Ready to wear", to: "/products" }, { label: category?.name ?? "Category" }],
		};
	}
	const q = params.get("q");
	const isNew = params.get("isNew");
	return {
		fixed: {},
		missing: false,
		title: q ? `Results for “${q}”` : isNew ? "New arrivals" : "Ready to wear",
		intro: q ? null : "Jackets, suits, trousers, shirts and accessories, with sizes and availability shown for every piece.",
		crumbs: [{ label: "Ready to wear" }],
	};
}

/** The search box; submits on Enter and keeps the other filters. */
function SearchBox() {
	const [params, setParams] = useSearchParams();
	const [error, setError] = useState("");
	return (
		<form
			role="search"
			className="w-full sm:max-w-xs"
			onSubmit={(e) => {
				e.preventDefault();
				const q = String(new FormData(e.currentTarget).get("q") ?? "").trim();
				if (q && q.length < MIN_SEARCH_LENGTH) {
					setError(`Type at least ${MIN_SEARCH_LENGTH} characters`);
					return;
				}
				setError("");
				setParams(withParam(params, "q", q));
			}}
		>
			<Input
				key={params.get("q") ?? ""}
				label="Search ready to wear"
				name="q"
				type="search"
				defaultValue={params.get("q") ?? ""}
				placeholder="Navy, flannel, double-breasted…"
				error={error}
				data-testid="products-search"
			/>
		</form>
	);
}

/** The ready-to-wear catalogue, also used for category and collection pages. Filters, sort and page live in the URL. */
export default function Products() {
	const [params, setParams] = useSearchParams();
	const [filtersOpen, setFiltersOpen] = useState(false);
	const context = useListingContext();
	const query = productQuery(params, context.fixed);
	const products = useGetProductsQuery(query, { skip: context.missing });
	const facets = useGetProductFacetsQuery(facetQuery(query), { skip: context.missing });

	if (context.missing) return <NotFound />;

	const hide = context.fixed.category ? ["category"] : [];
	const filterCount = activeFilterCount(params);
	const meta = products.data?.meta;
	const hrefFor = (page) => {
		const next = new URLSearchParams(params);
		if (page > 1) next.set("page", String(page));
		else next.delete("page");
		const search = next.toString();
		return search ? `?${search}` : "?";
	};

	return (
		<>
			<Helmet>
				<title>{`${context.title ?? "Ready to wear"} | Advance Suite`}</title>
			</Helmet>
			<PageHeader crumbs={context.crumbs} eyebrow="Ready to wear" title={context.title ?? " "} intro={context.intro} />
			<div className="container-page py-10 lg:py-14">
				<div className="grid gap-10 lg:grid-cols-[16rem_1fr] lg:gap-14">
					<aside aria-label="Filters" className="hidden lg:block">
						<FilterPanel facets={facets.data} hide={hide} />
					</aside>
					<div>
						<div className="flex flex-col gap-4 border-b border-line pb-6 sm:flex-row sm:items-end sm:justify-between">
							<SearchBox />
							<div className="flex items-end gap-3">
								<Drawer
									title="Filters"
									side="left"
									open={filtersOpen}
									onOpenChange={setFiltersOpen}
									trigger={
										<Button variant="outline" className="lg:hidden" data-testid="products-filters-open">
											<SlidersHorizontal aria-hidden="true" className="size-4" />
											Filters{filterCount > 0 ? ` (${filterCount})` : ""}
										</Button>
									}
									footer={
										<Button fullWidth onClick={() => setFiltersOpen(false)}>
											{meta
												? `Show ${meta.total === 1 ? "1 piece" : `${meta.total} pieces`}`
												: "Show results"}
										</Button>
									}
								>
									<div className="px-6 pb-6">
										<FilterPanel facets={facets.data} hide={hide} />
									</div>
								</Drawer>
								<Select
									label="Sort by"
									options={SORT_OPTIONS.map((o) => ({ value: o.key, label: o.label }))}
									value={params.get("sort") ?? DEFAULT_SORT}
									onChange={(e) =>
										setParams(
											withParam(params, "sort", e.target.value === DEFAULT_SORT ? null : e.target.value),
										)
									}
									className="w-48"
									data-testid="products-sort"
								/>
							</div>
						</div>

						{products.isError ? (
							<EmptyState
								className="mt-10"
								title="The catalogue could not be loaded"
								message="Check your connection and try again."
								action={
									<Button variant="outline" onClick={products.refetch}>
										Try again
									</Button>
								}
								data-testid="products-error"
							/>
						) : products.data && products.data.rows.length === 0 ? (
							<EmptyState
								className="mt-10"
								title="Nothing matches these filters"
								message="Try removing a filter or searching for something broader."
								action={
									filterCount > 0 || params.get("q") ? (
										<Button variant="outline" to={{ search: clearFilters(params).toString() }}>
											Clear filters
										</Button>
									) : null
								}
								data-testid="products-empty"
							/>
						) : (
							<ul
								className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 md:gap-x-6 xl:grid-cols-4"
								aria-busy={products.isFetching}
								data-testid="products-grid"
							>
								{products.data
									? products.data.rows.map((p, i) => (
											<li key={p.id}>
												<ProductCard product={p} priority={i < 4} />
											</li>
										))
									: Array.from({ length: 8 }, (_, i) => (
											<li key={i} aria-hidden="true">
												<Skeleton className="aspect-product w-full" />
												<Skeleton className="mt-4 h-4 w-3/4" />
												<Skeleton className="mt-2 h-4 w-1/3" />
											</li>
										))}
							</ul>
						)}
						{meta && meta.totalPages > 1 && (
							<div className="mt-14 flex flex-col items-center gap-4">
								<p className="text-xs text-ink-muted">
									Showing {(meta.page - 1) * PRODUCTS_PER_PAGE + 1}–
									{Math.min(meta.page * PRODUCTS_PER_PAGE, meta.total)} of {meta.total}
								</p>
								<Paginator page={meta.page} totalPages={meta.totalPages} hrefFor={hrefFor} />
							</div>
						)}
					</div>
				</div>
			</div>
		</>
	);
}
