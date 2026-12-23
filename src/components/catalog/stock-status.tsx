import type { StockStatus as Stock } from "../../data/labels.ts";
import { stockLabels } from "../../data/labels.ts";
import { cn } from "../../lib/utils.ts";

const tones: Record<Stock, string> = {
	in_stock: "bg-success-surface text-success",
	preorder: "bg-secondary text-brand",
	out_of_stock: "bg-muted text-muted-foreground",
};

/** Availability pill: a colored dot plus the label, never color alone. */
export function StockStatus({
	status,
	className,
}: {
	status: Stock;
	className?: string;
}) {
	return (
		<span
			className={cn(
				"inline-flex w-fit items-center gap-2 rounded-full px-3 py-1 text-caption font-semibold",
				tones[status],
				className,
			)}
		>
			<span
				className="size-1.5 shrink-0 rounded-full bg-current"
				aria-hidden="true"
			/>
			{stockLabels[status]}
		</span>
	);
}
