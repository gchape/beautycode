import { ChevronRight, Package, Plus, Search, X } from "lucide-react";
import { memo, useDeferredValue, useMemo, useState } from "react";
import {
	type AdminProduct,
	type Category,
	coverImage,
	discountPercent,
	finalPrice,
	money,
} from "../../data/catalog.ts";
import {
	type ProductStatus,
	statusLabels,
	stockLabels,
} from "../../data/labels.ts";
import { productImageProps } from "../../lib/product-images.ts";
import { Button } from "../ui/button.tsx";
import { Input } from "../ui/input.tsx";
import { Select } from "../ui/select.tsx";
import { ProductStatusBadge, StockDot } from "./product-status.tsx";

type StatusFilter = ProductStatus | "";

export function ProductList({
	products,
	categories,
	onEdit,
	onCreate,
}: {
	products: AdminProduct[];
	categories: Category[];
	onEdit: (product: AdminProduct) => void;
	onCreate: () => void;
}) {
	const [query, setQuery] = useState("");
	const [status, setStatus] = useState<StatusFilter>("");
	const [category, setCategory] = useState("");
	const categoryNames = useMemo(
		() => new Map(categories.map(({ slug, name }) => [slug, name])),
		[categories],
	);
	const categoryOptions = useMemo(
		() => [
			{ value: "", label: "ყველა კატეგორია" },
			...categories.map(({ slug, name }) => ({ value: slug, label: name })),
		],
		[categories],
	);
	const chips = useMemo(() => {
		const counts: Record<ProductStatus, number> = {
			draft: 0,
			published: 0,
			archived: 0,
		};
		for (const product of products) counts[product.status]++;
		return [
			["", "ყველა", products.length],
			...(Object.keys(statusLabels) as ProductStatus[]).map(
				(value) => [value, statusLabels[value], counts[value]] as const,
			),
		] as const;
	}, [products]);
	const deferredQuery = useDeferredValue(query);
	const term = deferredQuery.trim().toLowerCase();
	const rows = useMemo(
		() =>
			products.filter(
				(product) =>
					(!status || product.status === status) &&
					(!category || product.category_slug === category) &&
					(!term ||
						`${product.name} ${product.brand}`.toLowerCase().includes(term)),
			),
		[products, status, category, term],
	);
	const filtered = Boolean(query || status || category);
	function clear() {
		setQuery("");
		setStatus("");
		setCategory("");
	}
	return (
		<>
			<div className="admin-section-head">
				<div>
					<h2 className="admin-title">პროდუქტები</h2>
				</div>
				<Button
					size="compact"
					className="px-4"
					onClick={onCreate}
					disabled={!categories.length}
					data-edit="new"
				>
					<Plus size={16} aria-hidden="true" />
					ახალი პროდუქტი
				</Button>
			</div>
			<div className="admin-filters">
				<div className="relative min-w-0 flex-1">
					<Search
						size={17}
						className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground"
						aria-hidden="true"
					/>
					<Input
						density="compact"
						className="pl-9"
						type="search"
						aria-label="პროდუქტის ძებნა"
						placeholder="ძებნა: დასახელება ან ბრენდი"
						value={query}
						maxLength={200}
						onChange={(event) => setQuery(event.target.value)}
					/>
				</div>
				<div className="w-full sm:w-56">
					<Select
						density="compact"
						aria-label="კატეგორიით გაფილტვრა"
						value={category}
						onValueChange={setCategory}
						options={categoryOptions}
					/>
				</div>
			</div>
			<fieldset className="admin-chips">
				<legend className="sr-only">სტატუსით გაფილტვრა</legend>
				{chips.map(([value, label, count]) => (
					<label key={value} className="admin-chip">
						<input
							type="radio"
							name="product-status"
							className="sr-only"
							checked={status === value}
							onChange={() => setStatus(value)}
						/>
						{label}
						<span className="admin-chip-count">{count}</span>
					</label>
				))}
			</fieldset>
			<div className="admin-results-meta">
				<span role="status" aria-busy={query !== deferredQuery}>
					{filtered
						? `ნაპოვნია ${rows.length} / ${products.length}`
						: `${products.length} პროდუქტი`}
				</span>
				{filtered ? (
					<Button size="xs" variant="ghost" className="px-2" onClick={clear}>
						<X size={14} aria-hidden="true" />
						ფილტრების გასუფთავება
					</Button>
				) : null}
			</div>
			{rows.length > 0 ? (
				<ProductRows
					rows={rows}
					categoryNames={categoryNames}
					onEdit={onEdit}
				/>
			) : (
				<div className="admin-empty">
					<Search
						size={26}
						className="text-muted-foreground"
						aria-hidden="true"
					/>
					<p className="m-0 font-semibold">
						{products.length
							? "პროდუქტი ვერ მოიძებნა"
							: "პროდუქტები ჯერ არ არის"}
					</p>
					<p className="m-0 text-sm text-muted-foreground">
						{products.length
							? "შეცვალე საძიებო სიტყვა ან გაასუფთავე ფილტრები."
							: "დაამატე პირველი პროდუქტი."}
					</p>
					{filtered ? (
						<Button
							size="compact"
							variant="outline"
							className="px-4"
							onClick={clear}
						>
							ფილტრების გასუფთავება
						</Button>
					) : null}
				</div>
			)}
		</>
	);
}

// The image-heavy list stays out of the urgent search-input render.
const ProductRows = memo(function ProductRows({
	rows,
	categoryNames,
	onEdit,
}: {
	rows: AdminProduct[];
	categoryNames: Map<string, string>;
	onEdit: (product: AdminProduct) => void;
}) {
	return (
		<div className="admin-list">
			<div className="admin-list-head admin-product-cols" aria-hidden="true">
				<span />
				<span>პროდუქტი</span>
				<span>კატეგორია</span>
				<span>ფასი</span>
				<span>მარაგი</span>
				<span>სტატუსი</span>
				<span />
			</div>
			<ul className="m-0 list-none p-0">
				{rows.map((product) => {
					const cover = coverImage(product);
					const discount = discountPercent(product);
					return (
						<li key={product.id} className="admin-row admin-product-cols">
							<span className="admin-thumb">
								{cover ? (
									<img
										{...productImageProps(cover, "48px", "thumbnail")}
										alt=""
										width="48"
										height="48"
										loading="lazy"
									/>
								) : (
									<Package size={20} aria-hidden="true" />
								)}
							</span>
							<span className="min-w-0">
								<button
									type="button"
									className="admin-row-link"
									data-edit={product.id}
									onClick={() => onEdit(product)}
								>
									{product.name}
								</button>
								<span className="admin-row-sub">
									{product.brand || "ბრენდის გარეშე"}
								</span>
							</span>
							<span className="admin-cell admin-cell-category">
								{categoryNames.get(product.category_slug) ??
									product.category_slug}
							</span>
							<span className="admin-cell admin-cell-price">
								<span className="font-semibold">
									{money(finalPrice(product))}
								</span>
								{discount ? (
									<span className="admin-row-sub">
										<s>{money(product.price_minor)}</s> −{discount}%
									</span>
								) : null}
							</span>
							<span className="admin-cell admin-cell-stock">
								<StockDot status={product.stock_status} />
								{stockLabels[product.stock_status]}
							</span>
							<span className="admin-cell admin-cell-status">
								<ProductStatusBadge status={product.status} />
							</span>
							<ChevronRight
								size={18}
								className="admin-row-chevron"
								aria-hidden="true"
							/>
						</li>
					);
				})}
			</ul>
		</div>
	);
});
