import { Search } from "lucide-react";
import { useState, useTransition } from "react";
import { Button } from "../ui/button.tsx";
import { LoadingSpinner } from "../ui/loading-spinner.tsx";
import { useCatalogActions, useCatalogSearch } from "./catalog-state.tsx";

/**
 * The catalog's only text search. It subscribes to `q` alone, so filter and
 * sort changes never re-render it, and its pending state is local: only a
 * search it submitted shows the spinner.
 */
export function CatalogSearchForm() {
	const defaultValue = useCatalogSearch((search) => search.q ?? "");
	const { update } = useCatalogActions();
	const [pending, startTransition] = useTransition();
	const [query, setQuery] = useState(defaultValue);
	// Follow URL changes (back/forward, a removed chip) during render instead
	// of in an effect, so the field never paints a stale value first.
	const [syncedValue, setSyncedValue] = useState(defaultValue);
	if (syncedValue !== defaultValue) {
		setSyncedValue(defaultValue);
		setQuery(defaultValue);
	}
	return (
		<search>
			<form
				className="catalog-search"
				onSubmit={(event) => {
					event.preventDefault();
					startTransition(() => update({ q: query.trim() || undefined }));
				}}
			>
				<label className="sr-only" htmlFor="search">
					პროდუქტის ძებნა
				</label>
				<Search size={18} strokeWidth={1.75} aria-hidden="true" />
				<input
					id="search"
					enterKeyHint="search"
					type="search"
					autoComplete="off"
					placeholder="მაგ. ეპილატორი"
					value={query}
					maxLength={200}
					onChange={(event) => setQuery(event.target.value)}
				/>
				<Button
					type="submit"
					size="compact"
					className="sm:min-h-11 sm:px-6"
					disabled={pending}
					aria-busy={pending}
				>
					{pending ? <LoadingSpinner size={14} /> : null}
					ძებნა
				</Button>
			</form>
		</search>
	);
}
