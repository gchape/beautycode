import { createFileRoute, notFound } from "@tanstack/react-router";
import { Breadcrumb } from "../components/breadcrumb.tsx";
import { CategoryTabs } from "../components/catalog/category-tabs.tsx";
import { ProductGrid } from "../components/catalog/product-grid.tsx";
import { ProductSuggestions } from "../components/catalog/product-suggestions.tsx";
import { PageIntro } from "../components/layout/page-intro.tsx";
import { breadcrumbData, categoryPath, seoHead } from "../lib/seo.ts";
import { getProductsByCategory } from "../server/catalog.ts";

export const Route = createFileRoute("/categories/$slug")({
	loader: async ({
		params: { slug },
		parentMatchPromise,
		abortController: { signal },
	}) => {
		// The root route already loads every category; reuse that read.
		const [root, { products, others }] = await Promise.all([
			parentMatchPromise,
			getProductsByCategory({ data: { slug }, signal }),
		]);
		const category = root.loaderData?.find((c) => c.slug === slug);
		if (!category) throw notFound();
		return {
			category,
			products,
			others,
		};
	},
	head: ({ loaderData }) =>
		loaderData
			? seoHead({
					title: loaderData.category.name,
					description:
						loaderData.category.description || loaderData.category.name,
					path: categoryPath(loaderData.category.slug),
					data: breadcrumbData([
						{ name: "მთავარი", path: "/" },
						{
							name: loaderData.category.name,
							path: categoryPath(loaderData.category.slug),
						},
					]),
				})
			: {},
	component: CategoryPage,
});

function CategoryPage() {
	const { category, products, others } = Route.useLoaderData();
	return (
		<section className="site-container page-section">
			<Breadcrumb title={category.name} />
			<PageIntro
				title={category.name}
				description={category.description}
				meta={`${products.length} პროდუქტი`}
			/>
			<CategoryTabs />
			<h2 className="sr-only">პროდუქტების სია</h2>
			<ProductGrid products={products} roomy={products.length < 3} />
			<ProductSuggestions title="სხვა მოწყობილობები" products={others} />
		</section>
	);
}
