import { PackageOpen } from "lucide-react";
import { memo } from "react";
import { coverImage, type PublicProduct } from "../../data/catalog.ts";
import { ChatButton } from "../contact/chat-button.tsx";
import { Card } from "../ui/card.tsx";
import { ProductCard } from "./product-card.tsx";

export const ProductGrid = memo(function ProductGrid({
	products,
	prioritizeFirstImage = true,
}: {
	products: PublicProduct[];
	prioritizeFirstImage?: boolean;
}) {
	if (!products.length)
		return (
			<Card variant="empty">
				<PackageOpen size={36} strokeWidth={1} />
				<h2>პროდუქტები მალე დაემატება</h2>
				<p>დამატებითი ინფორმაციისთვის დაგვიკავშირდი.</p>
				<ChatButton variant="outline">დაგვიკავშირდი</ChatButton>
			</Card>
		);
	const firstImageIndex = prioritizeFirstImage
		? products.findIndex((product) => coverImage(product))
		: -1;
	return (
		<div className="product-grid grid grid-cols-3 gap-x-6 gap-y-10 max-[560px]:gap-x-3 max-[560px]:gap-y-7">
			{products.map((product, index) => (
				<ProductCard
					key={product.id}
					product={product}
					priority={index === firstImageIndex}
				/>
			))}
		</div>
	);
});
