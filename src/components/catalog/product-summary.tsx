import { Link } from "@tanstack/react-router";
import { Banknote, RotateCcw, Truck } from "lucide-react";
import type { RefObject } from "react";
import type { Category, PublicProduct } from "../../data/catalog.ts";
import type { ProductFigure } from "../../lib/product-facts.ts";
import { ProductFigures } from "./product-figures.tsx";
import { ProductOrderButton } from "./product-order-button.tsx";
import { ProductPrice } from "./product-price.tsx";
import { StockStatus } from "./stock-status.tsx";

export function ProductSummary({
	product,
	category,
	figures,
	orderButton,
}: {
	product: PublicProduct;
	category?: Category;
	figures: ProductFigure[];
	orderButton: RefObject<HTMLDivElement | null>;
}) {
	const eyebrow = [product.brand, category?.name].filter(Boolean).join(" · ");
	return (
		<div className="product-summary min-w-0">
			{eyebrow ? <span className="product-eyebrow">{eyebrow}</span> : null}
			<h1 className="heading-title">{product.name}</h1>
			<div className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-3">
				<ProductPrice product={product} className="m-0 text-price" />
				<StockStatus status={product.stock_status} />
			</div>
			<p className="text-reading mb-6 whitespace-pre-line">
				{product.description}
			</p>
			<ProductFigures figures={figures} />
			<div ref={orderButton}>
				<ProductOrderButton product={product} size="lg" className="w-full" />
			</div>
			<p className="mt-3 text-center text-sm text-muted-foreground">
				შეკვეთის დეტალებს ჩატში შევათანხმებთ.
			</p>
			<ul className="trust-list">
				<li>
					<Link to="/delivery" className="trust-link">
						<Truck size={19} aria-hidden="true" />
						<span>უფასო მიწოდება მთელ საქართველოში</span>
					</Link>
				</li>
				<li>
					<div className="trust-link">
						<Banknote size={19} aria-hidden="true" />
						<span>გადარიცხვა ან კურიერთან ნაღდი ანგარიშსწორება</span>
					</div>
				</li>
				<li>
					<Link to="/returns" className="trust-link">
						<RotateCcw size={19} aria-hidden="true" />
						<span>დაბრუნება 14 დღის განმავლობაში, პირობების დაცვით</span>
					</Link>
				</li>
			</ul>
		</div>
	);
}
