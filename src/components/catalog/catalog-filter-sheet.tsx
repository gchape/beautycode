import { SlidersHorizontal } from "lucide-react";
import { type ReactNode, useState } from "react";
import { Button } from "../ui/button.tsx";
import {
	Sheet,
	SheetContent,
	SheetDescription,
	SheetTitle,
	SheetTrigger,
} from "../ui/sheet.tsx";
import { useCatalogResults, useCatalogSearch } from "./catalog-state.tsx";

/** Phone/tablet entry point to the filter panel, shown as a bottom sheet. */
export function CatalogFilterSheet({ children }: { children: ReactNode }) {
	const [open, setOpen] = useState(false);
	const activeCount = useCatalogSearch(
		({ category, min, max, discount }) =>
			Number(Boolean(category)) +
			Number(min !== undefined || max !== undefined) +
			Number(Boolean(discount)),
	);
	return (
		<Sheet open={open} onOpenChange={setOpen}>
			<SheetTrigger asChild>
				<Button variant="outline" size="compact" className="px-4 lg:hidden">
					<SlidersHorizontal size={16} aria-hidden="true" />
					ფილტრები
					{activeCount > 0 ? (
						<span className="grid size-5 place-items-center rounded-full bg-primary text-[0.6875rem] text-primary-foreground tabular-nums">
							{activeCount}
						</span>
					) : null}
				</Button>
			</SheetTrigger>
			<SheetContent
				side="bottom"
				className="max-h-[88dvh] gap-0 rounded-t-3xl border-0 p-0"
			>
				<div className="border-b border-border px-5 pt-5 pb-4 pr-16">
					<SheetTitle className="m-0 text-subheading font-bold">
						ფილტრები
					</SheetTitle>
					<SheetDescription className="mt-0.5 mb-0">
						შედეგები მაშინვე განახლდება
					</SheetDescription>
				</div>
				<div className="overflow-y-auto overscroll-contain px-5 py-5">
					{children}
				</div>
				<div className="border-t border-border p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
					<ShowResultsButton onClick={() => setOpen(false)} />
				</div>
			</SheetContent>
		</Sheet>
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
