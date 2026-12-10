import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import type { PublicProduct } from "../../data/catalog.ts";
import { ProductGrid } from "../catalog/product-grid.tsx";
import { SectionHeading } from "./section-heading.tsx";

export function FeaturedProducts({ products }: { products: PublicProduct[] }) {
	return (
		<section
			id="featured-products"
			className="site-container home-section scroll-mt-8"
		>
			<SectionHeading
				eyebrow="რჩეული"
				title="შერჩეული პროდუქტები"
				action={
					<Link
						className="action-link inline-flex min-h-11 items-center gap-2.5 border-b border-current text-sm hover:text-brand"
						to="/products"
						search={{}}
					>
						ყველა პროდუქტი{" "}
						<ArrowRight className="action-arrow" size={17} aria-hidden="true" />
					</Link>
				}
			/>
			<ProductGrid products={products} prioritizeFirstImage={false} />
		</section>
	);
}
