import {
	discountPercent,
	finalPrice,
	money,
	type PublicProduct,
} from "../../data/catalog.ts";
import { cn } from "../../lib/utils.ts";

export function ProductPrice({
	product,
	className,
}: {
	product: PublicProduct;
	className?: string;
}) {
	const price = finalPrice(product);
	const discounted = price < product.price_minor;
	return (
		<p
			className={cn("flex flex-wrap items-baseline gap-x-2 gap-y-0", className)}
		>
			<span className="sr-only">
				{discounted ? "ფასი ფასდაკლებით:" : "ფასი:"}
			</span>
			<span className="font-bold tabular-nums text-foreground">
				{money(price)}
			</span>{" "}
			{discounted ? (
				<del className="text-[0.8em] font-normal tabular-nums text-muted-foreground decoration-1">
					{money(product.price_minor)}
				</del>
			) : null}
		</p>
	);
}

/**
 * Quiet discount line set above a product name ("−47% ფასდაკლება"). Used
 * where a badge on the photo would cover the product.
 */
export function DiscountNote({
	product,
	className,
}: {
	product: PublicProduct;
	className?: string;
}) {
	const percent = discountPercent(product);
	if (percent <= 0) return null;
	return (
		<span
			className={cn(
				"block text-caption font-semibold tabular-nums text-brand",
				className,
			)}
		>
			−{percent}% ფასდაკლება
		</span>
	);
}
