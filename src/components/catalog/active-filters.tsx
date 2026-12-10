import { X } from "lucide-react";
import {
	type CatalogSearch,
	priceRangeLabel,
} from "../../lib/catalog-search.ts";
import { useCatalogActions, useCatalogSearch } from "./catalog-state.tsx";
import { useCategories } from "./category-context.tsx";

type Chip = { label: string; reset: Partial<CatalogSearch> };

/** Removable chips for every active filter, plus "clear all". */
export function ActiveFilters() {
	// Sorting is not a filter: changing it leaves the chips alone.
	const search = useCatalogSearch(({ q, category, min, max, discount }) => ({
		q,
		category,
		min,
		max,
		discount,
	}));
	const { update, clear } = useCatalogActions();
	const categories = useCategories();
	const chips: Chip[] = [];
	if (search.q) chips.push({ label: `„${search.q}“`, reset: { q: undefined } });
	if (search.category)
		chips.push({
			label:
				categories.find((category) => category.slug === search.category)
					?.name ?? search.category,
			reset: { category: undefined },
		});
	const price = priceRangeLabel(search);
	if (price)
		chips.push({ label: price, reset: { min: undefined, max: undefined } });
	if (search.discount)
		chips.push({ label: "ფასდაკლებით", reset: { discount: undefined } });
	if (!chips.length) return null;
	return (
		<ul
			aria-label="არჩეული ფილტრები"
			className="m-0 flex list-none flex-wrap items-center gap-2 p-0"
		>
			{chips.map(({ label, reset }) => (
				<li key={label} className="min-w-0 max-w-full">
					<button
						type="button"
						className="filter-chip"
						aria-label={`${label} — ფილტრის მოხსნა`}
						onClick={() => update(reset)}
					>
						<span className="min-w-0 wrap-anywhere">{label}</span>
						<X size={14} aria-hidden="true" />
					</button>
				</li>
			))}
			<li>
				<button
					type="button"
					onClick={clear}
					className="min-h-9 px-2 text-sm font-semibold underline underline-offset-4 hover:text-brand"
				>
					ყველას გასუფთავება
				</button>
			</li>
		</ul>
	);
}
