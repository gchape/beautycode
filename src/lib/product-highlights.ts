import type { PublicProduct } from "../data/catalog.ts";

export const productWarranty = (product: Pick<PublicProduct, "features">) =>
	product.features.find((feature) => /გარანტია/.test(feature));

export const productHighlights = (product: Pick<PublicProduct, "features">) =>
	product.features
		.filter((feature) => !/გარანტია|მიწოდება/.test(feature))
		.slice(0, 3);

/**
 * Epilator specs read from each product's feature list. `priority` is how a
 * shopper would name the spec when it matters most to them; `rule` says
 * which value wins: the larger number, having it at all, or more entries.
 */
export const epilatorComparisonFields = [
	{
		key: "power",
		label: "სიმძლავრე",
		priority: "მეტი სიმძლავრე",
		pattern: /სიმძლავრ/,
		rule: "number",
	},
	{
		key: "kit",
		label: "კომპლექტაცია",
		priority: "სრული კომპლექტი",
		pattern: /თავაკ|სათვალ/,
		rule: "present",
	},
	{
		key: "modes",
		label: "რეჟიმები",
		priority: "მეტი რეჟიმი",
		pattern: /რეჟიმ/,
		rule: "count",
	},
	{
		key: "impulses",
		label: "იმპულსები",
		priority: "მეტი იმპულსი",
		pattern: /იმპულს/,
		rule: "number",
	},
	{
		key: "cooling",
		label: "გაგრილება",
		priority: "გაგრილება",
		pattern: /გაგრილ|მოყინვ/,
		rule: "present",
	},
	{
		key: "warranty",
		label: "გარანტია",
		priority: "გრძელი გარანტია",
		pattern: /გარანტია/,
		rule: "number",
	},
] as const;

export const comparisonValue = (
	product: Pick<PublicProduct, "features">,
	pattern: RegExp,
) => product.features.filter((feature) => pattern.test(feature)).join("\n");
