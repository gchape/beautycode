import { Tabs } from "radix-ui";
import { Activity, useMemo } from "react";
import type { AdminProduct, Category } from "../../data/catalog.ts";
import { categoryEditKey } from "../../lib/admin/admin-search.ts";
import { useAdminView } from "../../lib/admin/use-admin-view.ts";
import { CategoryEditor } from "./category-editor.tsx";
import { CategoryList } from "./category-list.tsx";
import { useReturnFocus } from "./use-return-focus.ts";

export function CategorySection({
	open,
	onClose,
	categories,
	products,
	onSaved,
}: {
	open?: string;
	onClose: () => void;
	categories: Category[];
	products: AdminProduct[];
	onSaved: () => Promise<void>;
}) {
	const { go } = useAdminView();
	const category =
		open && open !== "new"
			? categories.find(({ slug }) => categoryEditKey(slug) === open)
			: undefined;
	const editing = open === "new" || category !== undefined;
	useReturnFocus(editing ? open : undefined);
	const productCounts = useMemo(() => {
		const counts = new Map<string, number>();
		for (const { category_slug } of products)
			counts.set(category_slug, (counts.get(category_slug) ?? 0) + 1);
		return counts;
	}, [products]);
	return (
		<Tabs.Content
			value="categories"
			forceMount
			className="outline-none data-[state=inactive]:hidden"
		>
			{editing ? (
				<CategoryEditor
					key={open}
					category={category}
					onSaved={onSaved}
					onClose={onClose}
				/>
			) : null}
			<Activity mode={editing ? "hidden" : "visible"}>
				<CategoryList
					categories={categories}
					productCounts={productCounts}
					onEdit={(item) =>
						go({ tab: "categories", edit: categoryEditKey(item.slug) })
					}
					onCreate={() => go({ tab: "categories", edit: "new" })}
				/>
			</Activity>
		</Tabs.Content>
	);
}
