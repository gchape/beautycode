import { Link } from "@tanstack/react-router";
import type { PublicProduct } from "../../data/catalog.ts";
import delivery from "../../data/policies/delivery.json";
import { Disclosure } from "../ui/disclosure.tsx";
import { ProductFeatures } from "./product-features.tsx";

// Static policy excerpts: computed once per module, not on every render.
const deliveryExcerpt = delivery.paragraphs.filter(({ text }) =>
	/ორი დღის|კურიერთან ნაღდი/.test(text),
);

export function ProductInformation({ product }: { product: PublicProduct }) {
	return (
		<div className="product-information">
			<h2 className="mb-3 text-subheading">აღწერა</h2>
			<p className="text-body whitespace-pre-line text-muted-foreground">
				{product.description}
			</p>
			<ProductFeatures features={product.features} />
			<div className="disclosure-group mt-8">
				<Disclosure title="მიწოდების პირობები">
					{deliveryExcerpt.map(({ text }) => (
						<p key={text}>{text}</p>
					))}
					<Link to="/delivery" className="text-link">
						მიწოდების სრული პირობები
					</Link>
				</Disclosure>
				<Disclosure title="დაბრუნების პირობები">
					<p>დაბრუნებაზე ვრცელდება პირობები და გამონაკლისები.</p>
					<Link to="/returns" className="text-link">
						დაბრუნების სრული პირობები
					</Link>
				</Disclosure>
			</div>
		</div>
	);
}
