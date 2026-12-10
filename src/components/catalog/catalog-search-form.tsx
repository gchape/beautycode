import { Search } from "lucide-react";
import { useState, useTransition } from "react";
import { Button } from "../ui/button.tsx";
import { Input } from "../ui/input.tsx";
import { Label } from "../ui/label.tsx";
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
				className="catalog-toolbar group mb-4 flex items-center gap-2 rounded-full p-1.5 pl-4 focus-within:border-border-strong focus-within:ring-4 focus-within:ring-secondary"
				onSubmit={(event) => {
					event.preventDefault();
					startTransition(() => update({ q: query.trim() || undefined }));
				}}
			>
				<Label className="sr-only" htmlFor="search">
					პროდუქტის ძებნა
				</Label>
				<Search
					size={18}
					strokeWidth={1.75}
					className="shrink-0 text-brand-muted transition-colors group-focus-within:text-brand"
					aria-hidden="true"
				/>
				<Input
					className="h-11 min-w-0 flex-1 appearance-none border-0 bg-transparent px-1 py-0 shadow-none focus-visible:outline-none focus-visible:ring-0 sm:py-0"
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
					className="relative h-11 min-h-11 gap-2 px-6 py-0 text-sm whitespace-nowrap"
					type="submit"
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
