import type { PublicProduct } from "../../data/catalog.ts";
import { SectionHeading } from "../layout/section-heading.tsx";
import { ProductCard } from "./product-card.tsx";

const suggestionSizes =
	"(max-width: 560px) 40vw, (max-width: 800px) 42vw, (width < 1100px) 26vw, 250px";

/** One row of other products, so no page is a dead end. */
export function ProductSuggestions({
	title,
	products,
}: {
	title: string;
	products: PublicProduct[];
}) {
	if (!products.length) return null;
	return (
		<section className="section-block">
			<SectionHeading title={title} />
			<div className="product-grid product-grid-row">
				{products.map((product) => (
					<ProductCard
						key={product.id}
						product={product}
						imageSizes={suggestionSizes}
					/>
				))}
			</div>
		</section>
	);
}
