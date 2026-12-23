import { PackageOpen } from "lucide-react";
import { memo, ViewTransition } from "react";
import { coverImage, type PublicProduct } from "../../data/catalog.ts";
import { productFacts } from "../../lib/product-facts.ts";
import { cn } from "../../lib/utils.ts";
import { ChatButton } from "../contact/chat-button.tsx";
import { ProductCard } from "./product-card.tsx";

const roomyImageSizes =
	"(max-width: 560px) 44vw, (max-width: 1100px) 42vw, 520px";

export const ProductGrid = memo(function ProductGrid({
	products,
	roomy = false,
}: {
	products: PublicProduct[];
	/** One or two products: larger cards instead of an empty column. */
	roomy?: boolean;
}) {
	if (!products.length)
		return (
			<div className="empty-state">
				<span className="empty-state-icon" aria-hidden="true">
					<PackageOpen size={26} strokeWidth={1.5} />
				</span>
				<h2>პროდუქტები მალე დაემატება</h2>
				<p>დამატებითი ინფორმაციისთვის დაგვიკავშირდი.</p>
				<ChatButton variant="outline">დაგვიკავშირდი</ChatButton>
			</div>
		);
	const firstImageIndex = products.findIndex((product) => coverImage(product));
	return (
		<div className={cn("product-grid", roomy && "product-grid-roomy")}>
			{products.map((product, index) => (
				// Cards that stay glide to their new place. No enter or exit: those
				// would compete with the router's own page transition.
				<ViewTransition key={product.id} default="none" update="product-move">
					<ProductCard
						product={product}
						priority={index === firstImageIndex}
						imageSizes={roomy ? roomyImageSizes : undefined}
						figure={
							products.length === 1
								? productFacts(product).figures[0]
								: undefined
						}
					/>
				</ViewTransition>
			))}
		</div>
	);
});
