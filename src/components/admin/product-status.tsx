import type { ProductStatus, StockStatus } from "../../data/labels.ts";
import { statusLabels } from "../../data/labels.ts";

export function ProductStatusBadge({ status }: { status: ProductStatus }) {
	return (
		<span className="admin-pill" data-tone={status}>
			{statusLabels[status]}
		</span>
	);
}

export function StockDot({ status }: { status: StockStatus }) {
	return (
		<span className="admin-stock-dot" data-stock={status} aria-hidden="true" />
	);
}
