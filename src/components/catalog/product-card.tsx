import { Link } from "@tanstack/react-router";
import { PackageOpen } from "lucide-react";
import { memo } from "react";
import type { PublicProduct } from "../../data/catalog.ts";
import { coverImage, discountPercent } from "../../data/catalog.ts";
import { stockLabels } from "../../data/labels.ts";
import { productImageProps } from "../../lib/product-images.ts";
import { productLinkMotion } from "../../lib/product-transition.ts";
import { ProductOrderButton } from "./product-order-button.tsx";
import { ProductPrice } from "./product-price.tsx";

const cardImageSizes =
	"(width < 23em) calc(100vw - 32px - 2rem), (max-width: 560px) calc((100vw - 47px) / 2 - 32px), (width < 640px) calc((100vw - 56px) / 2 - 32px), (max-width: 800px) calc((100vw - 72px) / 2 - 48px), (width < 1100px) calc((100vw - 96px) / 3 - 48px), (width < 1320px) calc((100vw - 128px) / 3 - 48px), 350px";

/** Memoized: product objects keep identity across filter changes. */
export const ProductCard = memo(function ProductCard({
	product,
	priority = false,
}: {
	product: PublicProduct;
	priority?: boolean;
}) {
	const unavailable = product.stock_status === "out_of_stock";
	return (
		<article className="product-card" data-unavailable={unavailable}>
			<Link
				className="product-image-link flex flex-1 flex-col rounded-xl"
				to="/products/$slug"
				params={{ slug: product.slug }}
				{...productLinkMotion(coverImage(product))}
			>
				<ProductCardMedia product={product} priority={priority} />
				<h3 className="product-card-title mt-4 mb-2">{product.name}</h3>
				<ProductPrice
					className="mt-auto mb-0 text-subheading"
					product={product}
				/>
			</Link>
			<ProductOrderButton
				variant="outline"
				className="mt-4 w-full gap-2 px-3 text-sm"
				product={product}
			/>
		</article>
	);
});

function ProductCardMedia({
	product,
	priority,
}: {
	product: PublicProduct;
	priority: boolean;
}) {
	const image = coverImage(product);
	const discount = discountPercent(product);
	const badge =
		product.stock_status === "in_stock"
			? null
			: stockLabels[product.stock_status];
	return (
		<div className="product-card-media surface-image" data-product-frame>
			{image ? (
				<img
					className="product-image"
					{...productImageProps(
						image,
						priority ? cardImageSizes : `auto, ${cardImageSizes}`,
					)}
					alt={
						product.images[0]?.alt === product.name
							? ""
							: product.images[0]?.alt || ""
					}
					width="400"
					height="400"
					loading={priority ? "eager" : "lazy"}
					fetchPriority={priority ? "high" : undefined}
					decoding="async"
				/>
			) : (
				<PackageOpen size={55} strokeWidth={1} aria-hidden="true" />
			)}
			<div className="absolute inset-x-3 top-3 flex flex-wrap justify-between gap-2">
				{discount > 0 ? (
					<span className="product-badge bg-primary text-primary-foreground">
						−{discount}%
					</span>
				) : null}
				{badge ? (
					<span className="product-badge ml-auto bg-background/90 text-foreground">
						{badge}
					</span>
				) : null}
			</div>
		</div>
	);
}
