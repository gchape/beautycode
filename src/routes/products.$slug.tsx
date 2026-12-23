import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Breadcrumb, Crumb } from "../components/breadcrumb.tsx";
import { ProductGallery } from "../components/catalog/product-gallery.tsx";
import { ProductInformation } from "../components/catalog/product-information.tsx";
import { ProductPurchaseBar } from "../components/catalog/product-purchase-bar.tsx";
import { ProductSummary } from "../components/catalog/product-summary.tsx";
import { coverImage } from "../data/catalog.ts";
import {
	breadcrumbData,
	categoryPath,
	productData,
	productPath,
	seoHead,
} from "../lib/seo.ts";
import { getProduct } from "../server/catalog.ts";

export const Route = createFileRoute("/products/$slug")({
	loader: async ({
		params: { slug },
		parentMatchPromise,
		abortController: { signal },
	}) => {
		// The root route already loads every category; reuse that read.
		const [root, product] = await Promise.all([
			parentMatchPromise,
			getProduct({ data: { slug }, signal }),
		]);
		if (!product) throw notFound();
		const category = root.loaderData?.find(
			(c) => c.slug === product.category_slug,
		);
		return { product, category };
	},
	head: ({ loaderData }) => {
		if (!loaderData) return {};
		const { product, category } = loaderData;
		return seoHead({
			title: product.name,
			description:
				product.meta_description || product.description.slice(0, 180),
			path: productPath(product.slug),
			image: coverImage(product) || undefined,
			data: [
				productData(product),
				breadcrumbData([
					{ name: "მთავარი", path: "/" },
					category
						? { name: category.name, path: categoryPath(category.slug) }
						: { name: "პროდუქტები", path: "/products" },
					{ name: product.name, path: productPath(product.slug) },
				]),
			],
		});
	},
	component: ProductPage,
});

function ProductPage() {
	const { product, category } = Route.useLoaderData();
	return (
		<section className="site-container page-section">
			<Breadcrumb title={product.name}>
				<Crumb>
					{category ? (
						<Link to="/categories/$slug" params={{ slug: category.slug }}>
							{category.name}
						</Link>
					) : (
						<Link to="/products" search={{}}>
							პროდუქტები
						</Link>
					)}
				</Crumb>
			</Breadcrumb>
			<div className="product-layout">
				<ProductGallery key={product.id} product={product} />
				<div className="min-w-0">
					<ProductSummary product={product} category={category} />
					<ProductInformation product={product} />
				</div>
			</div>
			<ProductPurchaseBar product={product} />
		</section>
	);
}
