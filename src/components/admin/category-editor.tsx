import { useMutation } from "@tanstack/react-query";
import type { Category } from "../../data/catalog.ts";
import { adminApi } from "../../lib/admin/api.ts";
import { readCategoryForm } from "../../lib/admin/category-form.ts";
import {
	CategoryDetailsFields,
	CategorySettingsFields,
} from "./category-fields.tsx";
import { EditorFrame, EditorSection } from "./editor-layout.tsx";

export function CategoryEditor({
	category,
	onSaved,
	onClose,
}: {
	category?: Category;
	onSaved: () => Promise<void>;
	onClose: () => void;
}) {
	const save = useMutation({
		mutationFn: async (form: FormData) =>
			adminApi("categories", readCategoryForm(form, category?.slug)),
		onSuccess: onSaved,
	});
	return (
		<EditorFrame
			eyebrow={category ? "კატეგორია" : "კატეგორიები"}
			title={category?.name ?? "ახალი კატეგორია"}
			backLabel="კატეგორიების სიაში დაბრუნება"
			isNew={!category}
			pending={save.isPending}
			error={save.error}
			onSubmit={(form) => save.mutateAsync(form)}
			onClose={onClose}
			aside={
				<EditorSection title="პარამეტრები">
					<CategorySettingsFields category={category} />
				</EditorSection>
			}
		>
			<EditorSection title="ძირითადი ინფორმაცია">
				<CategoryDetailsFields category={category} />
			</EditorSection>
		</EditorFrame>
	);
}
