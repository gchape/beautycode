import { Link } from "@tanstack/react-router";
import delivery from "../../data/policies/delivery.json";
import type { ProductDetail } from "../../lib/product-facts.ts";
import { Disclosure } from "../ui/disclosure.tsx";
import { ProductFeatures } from "./product-features.tsx";

// Static policy excerpt: computed once per module, not on every render.
const deliveryExcerpt = delivery.paragraphs.filter(({ text }) =>
	/ორი დღის|კურიერთან ნაღდი/.test(text),
);

export function ProductInformation({ details }: { details: ProductDetail[] }) {
	return (
		<div className="product-information">
			<ProductFeatures details={details} />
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
					<p>
						ნივთის მიღებიდან 14 კალენდარული დღის განმავლობაში შეგიძლია დააბრუნო
						მიზეზის მითითების გარეშე. მოქმედებს გამონაკლისები, მაგალითად
						ჰიგიენის მიზნით დალუქული ნივთისთვის, რომელიც გაიხსნა.
					</p>
					<Link to="/returns" className="text-link">
						დაბრუნების სრული პირობები
					</Link>
				</Disclosure>
			</div>
		</div>
	);
}
