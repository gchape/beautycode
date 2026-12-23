import { createFileRoute, notFound } from "@tanstack/react-router";
import { Breadcrumb } from "../components/breadcrumb.tsx";
import { ProductGrid } from "../components/catalog/product-grid.tsx";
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
		const [root, products] = await Promise.all([
			parentMatchPromise,
			getProductsByCategory({ data: { slug }, signal }),
		]);
		const category = root.loaderData?.find((c) => c.slug === slug);
		if (!category) throw notFound();
		return {
			category,
			products,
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
	component: () => {
		const { category, products } = Route.useLoaderData();
		return (
			<section className="site-container page-section">
				<Breadcrumb title={category.name} />
				<PageIntro
					eyebrow="Beauty Code-ის კოლექცია"
					title={category.name}
					description={category.description}
					meta={`${products.length} პროდუქტი`}
				/>
				<h2 className="sr-only">პროდუქტების სია</h2>
				<ProductGrid products={products} />
			</section>
		);
	},
});
