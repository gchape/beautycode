import { Link } from "@tanstack/react-router";
import { useCategories } from "./category-context.tsx";

/** Side-step between categories where the header has no room for its links. */
export function CategoryTabs() {
	const categories = useCategories();
	if (categories.length < 2) return null;
	return (
		<nav className="category-tabs" aria-label="კატეგორიები">
			<ul>
				{categories.map(({ slug, name }) => (
					<li key={slug}>
						<Link
							to="/categories/$slug"
							params={{ slug }}
							className="filter-chip pressable"
						>
							{name}
						</Link>
					</li>
				))}
			</ul>
		</nav>
	);
}
