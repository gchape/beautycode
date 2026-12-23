import { Check } from "lucide-react";
import type { ProductDetail } from "../../lib/product-facts.ts";

/** Everything that is not a number. Modes carry the code shown on the device. */
export function ProductFeatures({ details }: { details: ProductDetail[] }) {
	if (!details.length) return null;
	return (
		<>
			<h2>მახასიათებლები</h2>
			<ul className="product-features">
				{details.map(({ code, text }) => (
					<li key={code ?? text}>
						{code ? (
							<span className="product-mode">{code}</span>
						) : (
							<span className="product-check">
								<Check size={14} strokeWidth={2.5} aria-hidden="true" />
							</span>
						)}
						{text}
					</li>
				))}
			</ul>
		</>
	);
}
