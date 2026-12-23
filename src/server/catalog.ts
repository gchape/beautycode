import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { epilatorCategory } from "../data/catalog.ts";

const slugInput = z.object({ slug: z.string().min(1).max(200) });
/** One row of suggestions on desktop, two on phones. */
const suggestionCount = 4;
const searchInput = z.object({ query: z.string().max(200).optional() });

async function products() {
	const [{ getDatabase }, { queryPublicProducts, queryProduct }] =
		await Promise.all([import("./database.ts"), import("./products.ts")]);
	const db = getDatabase();
	return {
		list: (options?: Parameters<typeof queryPublicProducts>[1]) =>
			queryPublicProducts(db, options),
		one: (slug: string) => queryProduct(db, slug),
	};
}

export const getProducts = createServerFn({ method: "GET" })
	.validator(searchInput)
	.handler(async ({ data }) => (await products()).list({ query: data.query }));

/** The product and what to look at next: its own category first. */
export const getProduct = createServerFn({ method: "GET" })
	.validator(slugInput)
	.handler(async ({ data }) => {
		const catalog = await products();
		const product = catalog.one(data.slug);
		if (!product) return null;
		const related = catalog.list({
			excludeSlug: product.slug,
			categoryFirst: product.category_slug,
			limit: suggestionCount,
		});
		return { product, related };
	});

export const getProductsByCategory = createServerFn({ method: "GET" })
	.validator(slugInput)
	.handler(async ({ data }) => {
		const catalog = await products();
		return {
			products: catalog.list({ category: data.slug }),
			others: catalog.list({
				excludeCategory: data.slug,
				limit: suggestionCount,
			}),
		};
	});

export const getHomeProducts = createServerFn({ method: "GET" }).handler(
	async () => {
		const catalog = await products();
		return {
			featured: catalog.list({ limit: 6 }),
			epilators: catalog.list({ category: epilatorCategory, limit: 2 }),
		};
	},
);

export const getCategories = createServerFn({ method: "GET" }).handler(
	async () => {
		const [{ getDatabase }, { queryCategories }] = await Promise.all([
			import("./database.ts"),
			import("./categories.ts"),
		]);
		return queryCategories(getDatabase());
	},
);
