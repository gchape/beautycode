import { Link } from "@tanstack/react-router";
import { SearchX } from "lucide-react";
import { useId } from "react";
import {
	type CatalogSearch,
	hasActiveFilters,
} from "../../lib/catalog-search.ts";
import { ChatButton } from "../contact/chat-button.tsx";
import { Button } from "../ui/button.tsx";
import { Select } from "../ui/select.tsx";
import { ActiveFilters } from "./active-filters.tsx";
import { CatalogFilterPanel } from "./catalog-filter-panel.tsx";
import { CatalogFilterSheet } from "./catalog-filter-sheet.tsx";
import { CatalogSearchForm } from "./catalog-search-form.tsx";
import {
	useCatalogActions,
	useCatalogLoading,
	useCatalogMatches,
	useCatalogResults,
	useCatalogSearch,
} from "./catalog-state.tsx";
import { useCategories } from "./category-context.tsx";
import { ProductGrid } from "./product-grid.tsx";

/**
 * Catalog layout. It subscribes to nothing, so it never re-renders on filter
 * changes; every leaf reads only its own slice (see catalog-state.tsx).
 */
export function CatalogView() {
	return (
		<div className="catalog-layout">
			<aside className="catalog-sidebar" aria-label="ფილტრები">
				<CatalogFilterPanel />
			</aside>
			<div className="min-w-0">
				<CatalogSearchForm />
				<div className="catalog-status">
					<CatalogFilterSheet>
						<CatalogFilterPanel />
					</CatalogFilterSheet>
					<ResultCount />
					<SortSelect />
				</div>
				<ActiveFilters />
				<div className="mt-5">
					<CatalogResults />
				</div>
			</div>
		</div>
	);
}

function ResultCount() {
	const count = useCatalogResults().length;
	const loading = useCatalogLoading();
	return (
		<span role="status" aria-live="polite">
			{loading ? "იტვირთება…" : `${count} პროდუქტი`}
		</span>
	);
}

function CatalogResults() {
	const products = useCatalogResults();
	const loading = useCatalogLoading();
	const filtered = useCatalogSearch(hasActiveFilters);
	if (products.length === 0 && filtered) return <CatalogEmptyState />;
	return (
		<div aria-busy={loading} className="catalog-results">
			<h2 className="sr-only">პროდუქტების სია</h2>
			<ProductGrid products={products} />
		</div>
	);
}

const sortOptions = [
	{ value: "newest", label: "ახალი" },
	{ value: "price-asc", label: "იაფიდან ძვირისკენ" },
	{ value: "price-desc", label: "ძვირიდან იაფისკენ" },
] satisfies readonly {
	value: NonNullable<CatalogSearch["sort"]>;
	label: string;
}[];

function SortSelect() {
	const sort = useCatalogSearch((search) => search.sort ?? "newest");
	const { update } = useCatalogActions();
	const labelId = useId();
	return (
		<div className="flex w-full min-w-0 items-center justify-end gap-2 text-sm text-muted-foreground sm:w-auto">
			<span id={labelId} className="max-sm:sr-only">
				დალაგება
			</span>
			<Select
				aria-labelledby={labelId}
				density="compact"
				className="w-full rounded-full px-4 font-semibold sm:w-56"
				options={sortOptions}
				value={sort}
				onValueChange={(value) =>
					update({ sort: value as CatalogSearch["sort"] })
				}
			/>
		</div>
	);
}

/**
 * Zero results: say why, offer the fastest way out (loosen filters, or drop
 * the query), suggest categories, and keep a human one tap away.
 */
function CatalogEmptyState() {
	const query = useCatalogSearch((search) => search.q);
	// Matches for the text query alone: is loosening the filters enough?
	const relaxedCount = useCatalogMatches().length;
	const { update, clear } = useCatalogActions();
	const categories = useCategories();
	// Text matched something, but the filters hid it all.
	const filtersHideResults = relaxedCount > 0;
	return (
		<section className="catalog-empty" aria-labelledby="catalog-empty-title">
			<span className="catalog-empty-icon" aria-hidden="true">
				<SearchX size={26} strokeWidth={1.75} />
			</span>
			<h2 id="catalog-empty-title" className="m-0 text-subheading">
				{query
					? `„${query}“ — ვერაფერი მოიძებნა`
					: "ამ ფილტრებით ვერაფერი მოიძებნა"}
			</h2>
			<p className="mx-auto mt-2 mb-6 max-w-[46ch] text-sm text-muted-foreground">
				{filtersHideResults
					? `ძიებას ${relaxedCount} პროდუქტი ემთხვევა, მაგრამ არჩეული ფილტრები მათ მალავს.`
					: "შეამოწმე მართლწერა ან სცადე უფრო ზოგადი სიტყვა, მაგალითად „ეპილატორი“."}
			</p>
			<div className="flex flex-wrap justify-center gap-3">
				{filtersHideResults ? (
					<Button
						onClick={() =>
							update({
								category: undefined,
								discount: undefined,
								min: undefined,
								max: undefined,
							})
						}
					>
						ფილტრების მოხსნა
					</Button>
				) : (
					<Button onClick={clear}>ყველა პროდუქტის ნახვა</Button>
				)}
				<ChatButton variant="outline">გვკითხე ჩატში</ChatButton>
			</div>
			{categories.length > 0 ? (
				<nav
					aria-label="შემოთავაზებული კატეგორიები"
					className="mt-8 border-t border-border pt-6"
				>
					<p className="mb-3 text-caption font-semibold text-muted-foreground">
						ან დაათვალიერე კატეგორიები
					</p>
					<ul className="m-0 flex list-none flex-wrap justify-center gap-2 p-0">
						{categories.map((category) => (
							<li key={category.slug}>
								<Link
									to="/categories/$slug"
									params={{ slug: category.slug }}
									className="filter-chip"
								>
									{category.name}
								</Link>
							</li>
						))}
					</ul>
				</nav>
			) : null}
		</section>
	);
}
