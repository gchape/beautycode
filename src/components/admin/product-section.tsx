import { Tabs } from "radix-ui";
import { Activity } from "react";
import type { AdminProduct, Category } from "../../data/catalog.ts";
import { useAdminView } from "../../lib/admin/use-admin-view.ts";
import { ProductEditor } from "./product-editor.tsx";
import { ProductList } from "./product-list.tsx";
import { useReturnFocus } from "./use-return-focus.ts";

export function ProductSection({
	open,
	onClose,
	products,
	categories,
	onSaved,
}: {
	open?: string;
	onClose: () => void;
	products: AdminProduct[];
	categories: Category[];
	onSaved: () => Promise<void>;
}) {
	const { go } = useAdminView();
	const product =
		open && open !== "new"
			? products.find(({ id }) => String(id) === open)
			: undefined;
	const editing = open === "new" || product !== undefined;
	useReturnFocus(editing ? open : undefined);
	return (
		<Tabs.Content
			value="products"
			forceMount
			className="outline-none data-[state=inactive]:hidden"
		>
			{editing ? (
				<ProductEditor
					key={open}
					product={product}
					categories={categories}
					onSaved={onSaved}
					onClose={onClose}
				/>
			) : null}
			{/* Hidden, not unmounted: search, filters and scroll survive editing. */}
			<Activity mode={editing ? "hidden" : "visible"}>
				<ProductList
					products={products}
					categories={categories}
					onEdit={(item) => go({ edit: item.id })}
					onCreate={() => go({ edit: "new" })}
				/>
			</Activity>
		</Tabs.Content>
	);
}
