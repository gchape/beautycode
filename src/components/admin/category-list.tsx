import { ChevronRight, Plus } from "lucide-react";
import type { Category } from "../../data/catalog.ts";
import { categoryEditKey } from "../../lib/admin/admin-search.ts";
import { categoryIcons } from "../category-icons.ts";
import { Button } from "../ui/button.tsx";

export function CategoryList({
	categories,
	productCounts,
	onEdit,
	onCreate,
}: {
	categories: Category[];
	productCounts: Map<string, number>;
	onEdit: (category: Category) => void;
	onCreate: () => void;
}) {
	return (
		<>
			<div className="admin-section-head">
				<div>
					<h2 className="admin-title">კატეგორიები</h2>
				</div>
				<Button
					size="compact"
					className="px-4"
					onClick={onCreate}
					data-edit="new"
				>
					<Plus size={16} aria-hidden="true" />
					ახალი კატეგორია
				</Button>
			</div>
			{categories.length ? (
				<div className="admin-list">
					<div
						className="admin-list-head admin-category-cols"
						aria-hidden="true"
					>
						<span />
						<span>კატეგორია</span>
						<span>პროდუქტები</span>
						<span>რიგი</span>
						<span />
					</div>
					<ul className="m-0 list-none p-0">
						{categories.map((category) => {
							const Icon = categoryIcons[category.icon];
							const count = productCounts.get(category.slug) ?? 0;
							return (
								<li
									key={category.slug}
									className="admin-row admin-category-cols"
								>
									<span className="admin-thumb text-brand">
										<Icon size={20} aria-hidden="true" />
									</span>
									<span className="min-w-0">
										<button
											type="button"
											className="admin-row-link"
											data-edit={categoryEditKey(category.slug)}
											onClick={() => onEdit(category)}
										>
											{category.name}
										</button>
										<span className="admin-row-sub line-clamp-1">
											{category.description || "აღწერის გარეშე"}
										</span>
									</span>
									<span className="admin-cell">{count} პროდუქტი</span>
									<span className="admin-cell admin-cell-order tabular-nums">
										<span className="lg:sr-only">რიგი </span>
										{category.sort_order}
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
			) : (
				<div className="admin-empty">
					<p className="m-0 font-semibold">კატეგორიები ჯერ არ არის</p>
					<p className="m-0 text-sm text-muted-foreground">
						პროდუქტის დასამატებლად ჯერ კატეგორია შექმენი.
					</p>
				</div>
			)}
		</>
	);
}
