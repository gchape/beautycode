import { ArrowRight, Check } from "lucide-react";
import {
	type FormEvent,
	type ReactNode,
	useId,
	useMemo,
	useState,
} from "react";
import type { PublicProduct } from "../../data/catalog.ts";
import { pricePresets } from "../../lib/catalog-search.ts";
import { cn } from "../../lib/utils.ts";
import { Button } from "../ui/button.tsx";
import { Checkbox } from "../ui/checkbox.tsx";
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
			<FilterSection title="კატეგორია">
				<CategoryOptions />
			</FilterSection>
			<FilterSection title="ფასი">
				<PriceOptions />
			</FilterSection>
			<FilterSection title="შეთავაზებები">
				<DiscountOption />
			</FilterSection>
		</div>
	);
}

function FilterSection({
	title,
	children,
}: {
	title: string;
	children: ReactNode;
}) {
	return (
		<section className="flex flex-col gap-2.5">
			<h3 className="m-0 text-sm font-bold">{title}</h3>
			{children}
		</section>
	);
}

/** A selectable row: check mark, label, optional trailing count. */
function FilterOption({
	selected,
	onSelect,
	children,
	count,
}: {
	selected: boolean;
	onSelect: () => void;
	children: ReactNode;
	count?: number;
}) {
	return (
		<button
			type="button"
			aria-pressed={selected}
			onClick={onSelect}
			className="filter-option"
		>
			<span className="filter-option-mark" aria-hidden="true">
				{selected ? <Check size={13} strokeWidth={3} /> : null}
			</span>
			<span className="min-w-0 flex-1 text-left">{children}</span>
			{count !== undefined ? (
				<span className="text-caption tabular-nums text-muted-foreground">
					{count}
				</span>
			) : null}
		</button>
	);
}

function CategoryOptions() {
	const selected = useCatalogSearch((search) => search.category);
	const { update } = useCatalogActions();
	const categories = useCategories();
	// Counts follow the text query only, so they stay put while filtering.
	const matches = useCatalogMatches();
	const counts = useMemo(() => countByCategory(matches), [matches]);
	return (
		<div className="flex flex-col gap-0.5">
			<FilterOption
				selected={!selected}
				count={matches.length}
				onSelect={() => update({ category: undefined })}
			>
				ყველა
			</FilterOption>
			{categories.map((category) => (
				<FilterOption
					key={category.slug}
					selected={selected === category.slug}
					count={counts.get(category.slug) ?? 0}
					onSelect={() =>
						update({
							category: selected === category.slug ? undefined : category.slug,
						})
					}
				>
					{category.name}
				</FilterOption>
			))}
		</div>
	);
}

function countByCategory(products: readonly PublicProduct[]) {
	const counts = new Map<string, number>();
	for (const { category_slug } of products)
		counts.set(category_slug, (counts.get(category_slug) ?? 0) + 1);
	return counts;
}

function PriceOptions() {
	const currentMin = useCatalogSearch((search) => search.min);
	const currentMax = useCatalogSearch((search) => search.max);
	const { update } = useCatalogActions();
	return (
		<>
			<div className="flex flex-col gap-0.5">
				{pricePresets.map((preset) => {
					const min = "min" in preset ? preset.min : undefined;
					const max = "max" in preset ? preset.max : undefined;
					const selected = currentMin === min && currentMax === max;
					return (
						<FilterOption
							key={preset.label}
							selected={selected}
							onSelect={() =>
								update(
									selected ? { min: undefined, max: undefined } : { min, max },
								)
							}
						>
							{preset.label}
						</FilterOption>
					);
				})}
			</div>
			{/* Remount when the URL range changes so the inputs show it. */}
			<CustomPriceRange
				key={`${currentMin ?? ""}-${currentMax ?? ""}`}
				min={currentMin}
				max={currentMax}
				onApply={update}
			/>
		</>
	);
}

function CustomPriceRange({
	min,
	max,
	onApply,
}: {
	min?: number;
	max?: number;
	onApply: (range: { min?: number; max?: number }) => void;
}) {
	const id = useId();
	const [from, setFrom] = useState(min === undefined ? "" : String(min));
	const [to, setTo] = useState(max === undefined ? "" : String(max));
	const parse = (value: string) =>
		value.trim() === "" ? undefined : Math.max(0, Number(value));
	function submit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		let nextMin = parse(from);
		let nextMax = parse(to);
		if (nextMin !== undefined && nextMax !== undefined && nextMin > nextMax)
			[nextMin, nextMax] = [nextMax, nextMin];
		onApply({ min: nextMin, max: nextMax });
	}
	return (
		<form
			onSubmit={submit}
			className="mt-1 grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] items-end gap-2"
			aria-label="ფასის დიაპაზონი"
		>
			<label htmlFor={`${id}-min`} className="flex flex-col gap-1 text-caption">
				<span className="text-muted-foreground">დან, ₾</span>
				<Input
					id={`${id}-min`}
					type="number"
					inputMode="decimal"
					min="0"
					step="0.01"
					density="compact"
					className="tabular-nums"
					value={from}
					onChange={(event) => setFrom(event.target.value)}
				/>
			</label>
			<label htmlFor={`${id}-max`} className="flex flex-col gap-1 text-caption">
				<span className="text-muted-foreground">მდე, ₾</span>
				<Input
					id={`${id}-max`}
					type="number"
					inputMode="decimal"
					min="0"
					step="0.01"
					density="compact"
					className="tabular-nums"
					value={to}
					onChange={(event) => setTo(event.target.value)}
				/>
			</label>
			<Button
				type="submit"
				variant="outline"
				size="icon-lg"
				className="sm:size-9 sm:min-h-9"
				aria-label="ფასის დიაპაზონის გამოყენება"
			>
				<ArrowRight size={16} aria-hidden="true" />
			</Button>
		</form>
	);
}

function DiscountOption() {
	const checked = useCatalogSearch((search) => search.discount ?? false);
	const { update } = useCatalogActions();
	const id = useId();
	return (
		<label
			htmlFor={id}
			className={cn(
				"flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border px-3 py-2 text-sm sm:min-h-10",
				checked
					? "border-primary bg-muted font-semibold"
					: "border-border hover:border-border-strong",
			)}
		>
			<Checkbox
				id={id}
				className="size-4.5 rounded-md"
				checked={checked}
				onCheckedChange={(value) =>
					update({ discount: value === true || undefined })
				}
			/>
			მხოლოდ ფასდაკლებით
		</label>
	);
}
