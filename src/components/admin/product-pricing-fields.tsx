import { useId, useState } from "react";
import type { AdminProduct } from "../../data/catalog.ts";
import { statusLabels, stockLabels } from "../../data/labels.ts";
import { Input } from "../ui/input.tsx";
import { Select } from "../ui/select.tsx";
import { Field } from "./field.tsx";

const toOptions = (labels: Record<string, string>) =>
	Object.entries(labels).map(([value, label]) => ({ value, label }));
const statusOptions = toOptions(statusLabels);
const stockOptions = toOptions(stockLabels);

export function ProductVisibilityFields({
	product,
}: {
	product?: AdminProduct;
}) {
	return (
		<Field label="სტატუსი">
			<Select
				name="status"
				defaultValue={product?.status || "published"}
				options={statusOptions}
			/>
		</Field>
	);
}

const toGel = (minor: number | null | undefined) =>
	minor == null ? "" : String(minor / 100);

/** Prices with a live discount line, checked as you type. */
export function ProductPriceFields({ product }: { product?: AdminProduct }) {
	const priceNote = useId();
	const [price, setPrice] = useState(() => toGel(product?.price_minor));
	const [sale, setSale] = useState(() => toGel(product?.sale_price_minor));
	const regular = Number(price);
	const discounted = Number(sale);
	const hasSale = sale.trim() !== "" && Number.isFinite(discounted);
	const tooHigh = hasSale && price.trim() !== "" && discounted > regular;
	const percent =
		hasSale && !tooHigh && regular > 0 && discounted < regular
			? Math.round((1 - discounted / regular) * 100)
			: 0;
	return (
		<>
			<div className="grid min-w-0 gap-4 sm:grid-cols-2 lg:grid-cols-1">
				<Field label="ფასი (₾)">
					<Input
						name="price"
						type="number"
						inputMode="decimal"
						min="0"
						max="1000000"
						step="0.01"
						required
						value={price}
						onChange={(event) => setPrice(event.target.value)}
					/>
				</Field>
				<Field label="ფასდაკლებით (₾)">
					<Input
						name="sale_price"
						type="number"
						inputMode="decimal"
						min="0"
						max={price.trim() && Number.isFinite(regular) ? regular : 1000000}
						step="0.01"
						placeholder="—"
						value={sale}
						aria-invalid={tooHigh || undefined}
						aria-describedby={tooHigh ? priceNote : undefined}
						onChange={(event) => setSale(event.target.value)}
					/>
				</Field>
			</div>
			<p id={priceNote} className="admin-price-note" aria-live="polite">
				{tooHigh ? (
					<span className="text-destructive">
						ფასდაკლებული ფასი ძირითადზე მეტია.
					</span>
				) : percent ? (
					<span className="admin-discount-tag">−{percent}%</span>
				) : null}
			</p>
			<Field label="მარაგი">
				<Select
					name="stock_status"
					defaultValue={product?.stock_status || "in_stock"}
					options={stockOptions}
				/>
			</Field>
		</>
	);
}
