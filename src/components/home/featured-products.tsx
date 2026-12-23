import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import type { PublicProduct } from "../../data/catalog.ts";
import { productFacts } from "../../lib/product-facts.ts";
import { ProductCard } from "../catalog/product-card.tsx";
import { SectionHeading } from "../layout/section-heading.tsx";

const wideImageSizes =
	"(max-width: 560px) 44vw, (max-width: 800px) 42vw, (width < 1100px) 28vw, 480px";

/** On wide screens the first and last of six products take a double width. */
export function FeaturedProducts({ products }: { products: PublicProduct[] }) {
	if (!products.length) return null;
	return (
		<section id="featured-products" className="site-container section-block">
			<SectionHeading
				title="შერჩეული პროდუქტები"
				action={
					<Link className="text-link" to="/products" search={{}}>
						ყველა პროდუქტი
						<ArrowRight className="action-arrow" size={16} aria-hidden="true" />
					</Link>
				}
			/>
			<div className="product-grid product-grid-lead">
				{products.map((product, index) => {
					const wide = index % 5 === 0;
					return (
						<ProductCard
							key={product.id}
							product={product}
							imageSizes={wide ? wideImageSizes : undefined}
							figure={wide ? productFacts(product).figures[0] : undefined}
						/>
					);
				})}
			</div>
		</section>
	);
}
