import { Link } from "@tanstack/react-router";
import { Banknote, Check, ShieldCheck, Truck } from "lucide-react";
import type { Category, PublicProduct } from "../../data/catalog.ts";
import {
	productHighlights,
	productWarranty,
} from "../../lib/product-highlights.ts";
import { ProductOrderButton } from "./product-order-button.tsx";
import { ProductPrice } from "./product-price.tsx";
import { StockStatus } from "./stock-status.tsx";

export function ProductSummary({
	product,
	category,
}: {
	product: PublicProduct;
	category?: Category;
}) {
	const highlights = productHighlights(product);
	const warranty = productWarranty(product);
	const eyebrow = [product.brand, category?.name].filter(Boolean).join(" · ");
	return (
		<div className="product-summary min-w-0">
			{eyebrow ? <span className="text-eyebrow block">{eyebrow}</span> : null}
			<h1 className="heading-title">{product.name}</h1>
			<div className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-3">
				<ProductPrice product={product} className="m-0 text-price" />
				<StockStatus status={product.stock_status} />
			</div>
			{highlights.length > 0 ? (
				<ul className="mb-7 space-y-2.5 text-body leading-relaxed">
					{highlights.map((feature) => (
						<li key={feature} className="flex items-start gap-3">
							<span className="mt-1 grid size-5 shrink-0 place-items-center rounded-full bg-secondary text-brand">
								<Check size={13} strokeWidth={2.5} aria-hidden="true" />
							</span>
							<span>{feature}</span>
						</li>
					))}
				</ul>
			) : null}
			<ProductOrderButton product={product} size="lg" className="w-full" />
			<p className="mt-3 text-center text-sm text-muted-foreground">
				შეკვეთის დეტალებს ჩატში შევათანხმებთ.
			</p>
			<ul className="my-6 grid gap-1 rounded-2xl border border-border bg-surface-sunken p-2 text-sm leading-relaxed [&_svg]:mt-0.5 [&_svg]:shrink-0 [&_svg]:text-brand">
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
				{warranty ? (
					<li>
						<Link to="/returns" className="trust-link">
							<ShieldCheck size={19} aria-hidden="true" />
							<span>{warranty}</span>
						</Link>
					</li>
				) : null}
			</ul>
		</div>
	);
}
