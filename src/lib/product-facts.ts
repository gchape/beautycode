import type { PublicProduct } from "../data/catalog.ts";

type WithFeatures = Pick<PublicProduct, "features">;

/** A spec worth a large number: "სიმძლავრის 9 დონე" → 9, სიმძლავრის დონე. */
export interface ProductFigure {
	value: string;
	label: string;
}

/** A plain feature. `code` is the mode name printed on the device itself. */
export interface ProductDetail {
	code?: string;
	text: string;
}

function parseFigure(feature: string): ProductFigure | undefined {
	const years = /^(\d+)-წლიანი (.+)$/.exec(feature);
	if (years) return { value: `${years[1]} წელი`, label: years[2] };
	const rating = /^(IPX?\d+) (.+)$/.exec(feature);
	if (rating) return { value: rating[1], label: rating[2] };
	const count = /^(?:([^\d—]+) )?(\d+)(?: (მილიონი|ნმ))? ([^\d]+)$/.exec(
		feature,
	);
	if (!count) return undefined;
	const [, before, number, unit, after] = count;
	return {
		value: [number, unit === "მილიონი" ? "მლნ" : unit]
			.filter(Boolean)
			.join(" "),
		label: [before, after].filter(Boolean).join(" "),
	};
}

function parseDetail(feature: string): ProductDetail {
	const mode = /^([A-Z]{2,4}) — (.+)$/.exec(feature);
	return mode ? { code: mode[1], text: mode[2] } : { text: feature };
}

/**
 * Splits a product's feature list for display: numbers lead, the rest stays a
 * list, and nothing appears twice. Delivery is left out because every product
 * page already states it. Values are only ever read, never inferred.
 */
export function productFacts(product: WithFeatures) {
	const figures: ProductFigure[] = [];
	const details: ProductDetail[] = [];
	for (const feature of product.features) {
		if (/მიწოდება/.test(feature)) continue;
		const figure = parseFigure(feature);
		if (figure) figures.push(figure);
		else details.push(parseDetail(feature));
	}
	return { figures, details };
}
