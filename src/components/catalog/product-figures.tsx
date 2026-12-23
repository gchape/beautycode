import type { ProductFigure } from "../../lib/product-facts.ts";

/** The specs that are numbers, set large. Labels read first to assistive tech. */
export function ProductFigures({ figures }: { figures: ProductFigure[] }) {
	if (!figures.length) return null;
	return (
		<dl className="product-figures">
			{figures.map(({ value, label }) => (
				<div key={label}>
					<dt>{label}</dt>
					<dd>{value}</dd>
				</div>
			))}
		</dl>
	);
}
