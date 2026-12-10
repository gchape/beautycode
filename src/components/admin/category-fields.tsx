import type { Category } from "../../data/catalog.ts";
import { categoryIconLabels } from "../../data/labels.ts";
import { Input } from "../ui/input.tsx";
import { Select } from "../ui/select.tsx";
import { Textarea } from "../ui/textarea.tsx";
import { Field } from "./field.tsx";

const iconOptions = Object.entries(categoryIconLabels).map(
	([value, label]) => ({ value, label }),
);

export function CategoryDetailsFields({ category }: { category?: Category }) {
	return (
		<>
			<Field label="დასახელება">
				<Input
					name="name"
					required
					maxLength={100}
					defaultValue={category?.name}
				/>
			</Field>
			<Field label="აღწერა" hint="ჩანს კატეგორიის გვერდზე.">
				<Textarea
					rows={4}
					name="description"
					maxLength={500}
					defaultValue={category?.description}
				/>
			</Field>
		</>
	);
}

export function CategorySettingsFields({ category }: { category?: Category }) {
	return (
		<>
			<Field label="რიგი" hint="ნაკლები რიცხვი სიის დასაწყისშია.">
				<Input
					type="number"
					name="sort_order"
					min="0"
					max="10000"
					required
					defaultValue={category?.sort_order || 0}
				/>
			</Field>
			<Field label="სიმბოლო" hint="ჩანს კატეგორიის ბარათზე და მენიუში.">
				<Select
					name="icon"
					defaultValue={category?.icon || "sparkles"}
					options={iconOptions}
				/>
			</Field>
		</>
	);
}
