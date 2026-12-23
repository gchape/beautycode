import { SlidersHorizontal } from "lucide-react";
import { type ReactNode, useCallback, useState } from "react";
import { Button } from "../ui/button.tsx";
import { Sheet } from "../ui/sheet.tsx";
import { useCatalogResults, useCatalogSearch } from "./catalog-state.tsx";

/** Phone/tablet entry point to the filter panel, shown as a bottom sheet. */
export function CatalogFilterSheet({ children }: { children: ReactNode }) {
	const [open, setOpen] = useState(false);
	const close = useCallback(() => setOpen(false), []);
	const activeCount = useCatalogSearch(
		({ category, min, max, discount }) =>
			Number(Boolean(category)) +
			Number(min !== undefined || max !== undefined) +
			Number(Boolean(discount)),
	);
	return (
		<>
			<Button
				variant="outline"
				size="compact"
				className="lg:hidden"
				aria-haspopup="dialog"
				aria-expanded={open}
				onClick={() => setOpen(true)}
			>
				<SlidersHorizontal size={16} aria-hidden="true" />
				ფილტრები
				{activeCount > 0 ? (
					<span className="filter-count">{activeCount}</span>
				) : null}
			</Button>
			<Sheet
				open={open}
				onClose={close}
				side="bottom"
				title="ფილტრები"
				description="შედეგები მაშინვე განახლდება"
				footer={<ShowResultsButton onClick={close} />}
			>
				{children}
			</Sheet>
		</>
	);
}

/** Its own component: only this button re-renders as the result count moves. */
function ShowResultsButton({ onClick }: { onClick: () => void }) {
	const count = useCatalogResults().length;
	return (
		<Button className="w-full" onClick={onClick}>
			ნახე {count} პროდუქტი
		</Button>
	);
}
