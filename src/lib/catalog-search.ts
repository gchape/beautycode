import * as z from "zod/mini";
import { finalPrice, type PublicProduct } from "../data/catalog.ts";

// zod/mini: this schema validates the URL in the browser, so size matters.
const price = z.optional(z.number().check(z.nonnegative()));

export const catalogSearchSchema = z.object({
	q: z.optional(z.string().check(z.maxLength(200))),
	category: z.optional(z.string()),
	discount: z.optional(z.boolean()),
	min: price,
	max: price,
	sort: z.optional(z.enum(["newest", "price-asc", "price-desc"])),
});

export type CatalogSearch = z.infer<typeof catalogSearchSchema>;

/** URL input: a malformed link opens the plain catalog, not an error page. */
export function parseCatalogSearch(search: unknown): CatalogSearch {
	const result = catalogSearchSchema.safeParse(search);
	return result.success ? result.data : {};
}

type Compare = (a: PublicProduct, b: PublicProduct) => number;

const byPrice: Compare = (a, b) => finalPrice(a) - finalPrice(b);

const sorters: Record<NonNullable<CatalogSearch["sort"]>, Compare> = {
	newest: (a, b) =>
		(b.created_at ?? "").localeCompare(a.created_at ?? "") || b.id - a.id,
	"price-asc": byPrice,
	"price-desc": (a, b) => byPrice(b, a),
};

export function filterProducts(
	products: readonly PublicProduct[],
	{ category, discount, min, max, sort = "newest" }: CatalogSearch,
): PublicProduct[] {
	const minMinor = min === undefined ? 0 : Math.round(min * 100);
	const maxMinor = max === undefined ? Infinity : Math.round(max * 100);

	return products
		.filter((product) => {
			const price = finalPrice(product);
			return (
				(!category || product.category_slug === category) &&
				(!discount || price < product.price_minor) &&
				price >= minMinor &&
				price <= maxMinor
			);
		})
		.sort(sorters[sort]);
}

/** Price bands offered as one-tap filters, in lari. */
export const pricePresets = [
	{ label: "100 ₾-მდე", max: 100 },
	{ label: "100 – 200 ₾", min: 100, max: 200 },
	{ label: "200 – 400 ₾", min: 200, max: 400 },
	{ label: "400 ₾ და მეტი", min: 400 },
] as const satisfies readonly (Pick<CatalogSearch, "min" | "max"> & {
	label: string;
})[];

export const hasActiveFilters = (search: CatalogSearch) =>
	Boolean(
		search.q ||
			search.category ||
			search.discount ||
			search.min !== undefined ||
			search.max !== undefined,
	);

/** Human label for the current price range, or null when unbounded. */
export function priceRangeLabel({ min, max }: CatalogSearch) {
	if (min !== undefined && max !== undefined) return `${min} – ${max} ₾`;
	if (min !== undefined) return `${min} ₾-დან`;
	if (max !== undefined) return `${max} ₾-მდე`;
	return null;
}
