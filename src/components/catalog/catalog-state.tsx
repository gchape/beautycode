import {
	getRouteApi,
	useNavigate,
	useRouterState,
} from "@tanstack/react-router";
import {
	createContext,
	type ReactNode,
	use,
	useDeferredValue,
	useMemo,
} from "react";
import type { PublicProduct } from "../../data/catalog.ts";
import {
	type CatalogSearch,
	filterProducts,
} from "../../lib/catalog-search.ts";

/**
 * Catalog state, pushed down to the components that use it.
 *
 * - The URL is the source of truth. Each control subscribes to its own slice
 *   with `useCatalogSearch(select)` and re-renders only when that slice
 *   changes: picking a category never touches the search form or price.
 * - Actions live in a context whose value never changes.
 * - Filtered results live in a second context. `CatalogProvider` re-renders
 *   when filters change, but its `children` come from a parent that does not,
 *   so React re-renders only the components that read the results.
 */
const catalogRoute = getRouteApi("/products/");

interface CatalogActions {
	/** Merge values into the URL search. Resolves once the page has updated. */
	update: (values: Partial<CatalogSearch>) => Promise<void>;
	clear: () => Promise<void>;
}

const ActionsContext = createContext<CatalogActions | null>(null);
const ResultsContext = createContext<PublicProduct[] | null>(null);

export function CatalogProvider({ children }: { children: ReactNode }) {
	const navigate = useNavigate({ from: "/products/" });
	const actions = useMemo<CatalogActions>(() => {
		const go = (
			search: CatalogSearch | ((previous: CatalogSearch) => CatalogSearch),
		) => navigate({ search, resetScroll: false, viewTransition: false });
		return {
			update: (values) => go((previous) => ({ ...previous, ...values })),
			clear: () => go({}),
		};
	}, [navigate]);

	const matches = useCatalogMatches();
	const category = useCatalogSearch((search) => search.category);
	const discount = useCatalogSearch((search) => search.discount);
	const min = useCatalogSearch((search) => search.min);
	const max = useCatalogSearch((search) => search.max);
	const sort = useCatalogSearch((search) => search.sort);
	const filtered = useMemo(
		() => filterProducts(matches, { category, discount, min, max, sort }),
		[matches, category, discount, min, max, sort],
	);
	// Deferred: controls respond at once, and the grid updates in a transition,
	// which is what lets its cards animate to their new places.
	const products = useDeferredValue(filtered);

	return (
		<ActionsContext value={actions}>
			<ResultsContext value={products}>{children}</ResultsContext>
		</ActionsContext>
	);
}

export function useCatalogActions() {
	const actions = use(ActionsContext);
	if (!actions) throw new Error("useCatalogActions needs <CatalogProvider>");
	return actions;
}

/** Products after every filter and the sort: what the grid shows. */
export function useCatalogResults() {
	const products = use(ResultsContext);
	if (!products) throw new Error("useCatalogResults needs <CatalogProvider>");
	return products;
}

/** Products matching the text query alone; changes only when `q` does. */
export function useCatalogMatches(): PublicProduct[] {
	return catalogRoute.useLoaderData();
}

/**
 * Subscribe to one slice of the URL search. The router shares structure
 * (`defaultStructuralSharing`), so a selected object that is equal by value
 * keeps its identity and does not re-render the caller.
 */
export function useCatalogSearch<T>(select: (search: CatalogSearch) => T): T {
	return useSearchSlice({ select }) as T;
}

// The router validates selected values as JSON-safe for structural sharing,
// which it cannot do for a generic T. Every selector here returns primitives
// or plain objects, so widen the signature once instead of at each call site.
const useSearchSlice = catalogRoute.useSearch as unknown as (options: {
	select: (search: CatalogSearch) => unknown;
}) => unknown;

/**
 * True while a new text query loads from the server. Filters and sort run
 * locally, so they never flip this (and never re-render its readers twice).
 */
export function useCatalogLoading() {
	return useRouterState({
		select: (state) =>
			state.isLoading &&
			state.location.pathname.replace(/\/$/, "") === "/products" &&
			(state.location.search as CatalogSearch).q !==
				(state.resolvedLocation?.search as CatalogSearch | undefined)?.q,
	});
}
