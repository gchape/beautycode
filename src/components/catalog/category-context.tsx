import { createContext, type ReactNode, use } from "react";
import type { Category } from "../../data/catalog.ts";

const CategoryContext = createContext<Category[]>([]);

export const useCategories = () => use(CategoryContext);

export function CategoryProvider({
	categories,
	children,
}: {
	categories: Category[];
	children: ReactNode;
}) {
	return <CategoryContext value={categories}>{children}</CategoryContext>;
}
