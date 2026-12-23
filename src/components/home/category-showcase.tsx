import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import {
	type Category,
	coverImage,
	type PublicProduct,
} from "../../data/catalog.ts";
import { productImageProps } from "../../lib/product-images.ts";
import { productTone } from "../../lib/product-tone.ts";
import { useCategories } from "../catalog/category-context.tsx";
import { categoryIcons } from "../category-icons.ts";
import { SectionHeading } from "../layout/section-heading.tsx";

/** Each category is shown by one of its own products; `products` supply it. */
export function CategoryShowcase({ products }: { products: PublicProduct[] }) {
	const categories = useCategories();
	if (!categories.length) return null;
	return (
		<section className="site-container section-block">
			<SectionHeading title="შეარჩიე კატეგორიით" />
			<ul className="category-rows">
				{categories.map((category) => (
					<li key={category.slug}>
						<CategoryRow
							category={category}
							product={products.find(
								(product) =>
									product.category_slug === category.slug &&
									coverImage(product),
							)}
						/>
					</li>
				))}
			</ul>
		</section>
	);
}

function CategoryRow({
	category,
	product,
}: {
	category: Category;
	product: PublicProduct | undefined;
}) {
	const Icon = categoryIcons[category.icon];
	return (
		<Link
			to="/categories/$slug"
			params={{ slug: category.slug }}
			className="category-row action-link"
			data-tone={product ? productTone(product) : undefined}
		>
			<span className="category-row-image">
				{product ? (
					<img
						{...productImageProps(
							product.images[0].url,
							"auto, (width < 640px) 5rem, 9rem",
						)}
						alt=""
						width="144"
						height="144"
						loading="lazy"
						decoding="async"
					/>
				) : (
					<Icon strokeWidth={1.25} aria-hidden="true" />
				)}
			</span>
			<h3>{category.name}</h3>
			<p>{category.description}</p>
			<ArrowRight className="action-arrow" size={24} aria-hidden="true" />
		</Link>
	);
}
