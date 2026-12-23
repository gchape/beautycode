import type { RefObject } from "react";
import type { PublicProduct } from "../../data/catalog.ts";
import { useInView } from "../../lib/use-in-view.ts";
import { ProductOrderButton } from "./product-order-button.tsx";
import { ProductPrice } from "./product-price.tsx";

/** Phones: keeps price and order within reach while the main button is not. */
export function ProductPurchaseBar({
	product,
	orderButton,
}: {
	product: PublicProduct;
	orderButton: RefObject<Element | null>;
}) {
	const hidden = useInView(orderButton);
	return (
		<div className="product-purchase-bar" data-hidden={hidden} inert={hidden}>
			<ProductPrice product={product} className="m-0 text-subheading" />
			<ProductOrderButton product={product} size="compact" />
		</div>
	);
}
