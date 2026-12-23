import { ArrowRight } from "lucide-react";
import {
	type FormEvent,
	type ReactNode,
	useId,
	useMemo,
	useState,
} from "react";
import type { PublicProduct } from "../../data/catalog.ts";
import { pricePresets } from "../../lib/catalog-search.ts";
import { Button } from "../ui/button.tsx";
import { Input } from "../ui/input.tsx";
import {
	useCatalogActions,
	useCatalogMatches,
	useCatalogSearch,
} from "./catalog-state.tsx";
import { useCategories } from "./category-context.tsx";

/**
 * All catalog filters in one panel, rendered in the desktop sidebar and in
 * the mobile sheet. The panel itself reads no state; each section subscribes
 * to its own URL params, so changing one filter re-renders only that section.
 */
export function CatalogFilterPanel() {
	return (
		<div className="flex flex-col gap-7">
			<CategoryFilter />
			<PriceFilter />
			<OfferFilter />
		</div>
	);
}

function FilterGroup({
	title,
	children,
}: {
	title: string;
	children: ReactNode;
}) {
	return (
		<fieldset className="filter-group">
			<legend>{title}</legend>
			{children}
		</fieldset>
	);
}

/** A native radio or checkbox row with an optional trailing count. */
function FilterOption({
	type,
	name,
	checked,
	onChange,
	count,
	children,
}: {
	type: "radio" | "checkbox";
	name?: string;
	checked: boolean;
	onChange: (checked: boolean) => void;
	count?: number;
	children: ReactNode;
}) {
	return (
		<label className="filter-option">
			<input
				type={type}
				name={name}
				checked={checked}
				onChange={(event) => onChange(event.target.checked)}
			/>
			<span className="min-w-0 flex-1">{children}</span>
			{count !== undefined ? (
				<span className="tabular-nums text-muted-foreground">{count}</span>
			) : null}
		</label>
	);
}

function CategoryFilter() {
	const name = useId();
	const selected = useCatalogSearch((search) => search.category);
	const { update } = useCatalogActions();
	const categories = useCategories();
	// Counts follow the text query only, so they stay put while filtering.
	const matches = useCatalogMatches();
	const counts = useMemo(() => countByCategory(matches), [matches]);
	return (
		<FilterGroup title="კატეგორია">
			<FilterOption
				type="radio"
				name={name}
				checked={!selected}
				count={matches.length}
				onChange={() => update({ category: undefined })}
			>
				ყველა
			</FilterOption>
			{categories.map((category) => (
				<FilterOption
					key={category.slug}
					type="radio"
					name={name}
					checked={selected === category.slug}
					count={counts.get(category.slug) ?? 0}
					onChange={() => update({ category: category.slug })}
				>
					{category.name}
				</FilterOption>
			))}
		</FilterGroup>
	);
}

function countByCategory(products: readonly PublicProduct[]) {
	const counts = new Map<string, number>();
	for (const { category_slug } of products)
		counts.set(category_slug, (counts.get(category_slug) ?? 0) + 1);
	return counts;
}

type PriceRange = { min?: number; max?: number };

const priceOptions: readonly (PriceRange & { label: string })[] = [
	{ label: "ნებისმიერი" },
	...pricePresets,
];

function PriceFilter() {
	const name = useId();
	const currentMin = useCatalogSearch((search) => search.min);
	const currentMax = useCatalogSearch((search) => search.max);
	const { update } = useCatalogActions();
	return (
		<FilterGroup title="ფასი">
			{priceOptions.map(({ label, min, max }) => (
				<FilterOption
					key={label}
					type="radio"
					name={name}
					checked={currentMin === min && currentMax === max}
					onChange={() => update({ min, max })}
				>
					{label}
				</FilterOption>
			))}
			{/* Remount when the URL range changes so the inputs show it. */}
			<CustomPriceRange
				key={`${currentMin ?? ""}-${currentMax ?? ""}`}
				min={currentMin}
				max={currentMax}
				onApply={update}
			/>
		</FilterGroup>
	);
}

const parsePrice = (value: string) =>
	value.trim() === "" ? undefined : Math.max(0, Number(value));

function CustomPriceRange({
	min,
	max,
	onApply,
}: PriceRange & { onApply: (range: PriceRange) => void }) {
	const [from, setFrom] = useState(min === undefined ? "" : String(min));
	const [to, setTo] = useState(max === undefined ? "" : String(max));
	function submit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const low = parsePrice(from);
		const high = parsePrice(to);
		const swapped = low !== undefined && high !== undefined && low > high;
		onApply(swapped ? { min: high, max: low } : { min: low, max: high });
	}
	return (
		<form
			onSubmit={submit}
			className="price-range"
			aria-label="ფასის დიაპაზონი"
		>
			<PriceInput label="დან, ₾" value={from} onChange={setFrom} />
			<PriceInput label="მდე, ₾" value={to} onChange={setTo} />
			<Button
				type="submit"
				variant="outline"
				size="icon"
				className="sm:size-10"
				aria-label="ფასის დიაპაზონის გამოყენება"
			>
				<ArrowRight size={16} aria-hidden="true" />
			</Button>
		</form>
	);
}

function PriceInput({
	label,
	value,
	onChange,
}: {
	label: string;
	value: string;
	onChange: (value: string) => void;
}) {
	const id = useId();
	return (
		<div>
			<label htmlFor={id}>{label}</label>
			<Input
				id={id}
				type="number"
				inputMode="decimal"
				min="0"
				step="0.01"
				className="tabular-nums"
				value={value}
				onChange={(event) => onChange(event.target.value)}
			/>
		</div>
	);
}

function OfferFilter() {
	const checked = useCatalogSearch((search) => search.discount ?? false);
	const { update } = useCatalogActions();
	return (
		<FilterGroup title="შეთავაზებები">
			<FilterOption
				type="checkbox"
				checked={checked}
				onChange={(next) => update({ discount: next || undefined })}
			>
				მხოლოდ ფასდაკლებით
			</FilterOption>
		</FilterGroup>
	);
}
