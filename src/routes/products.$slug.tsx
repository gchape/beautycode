import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useRef } from "react";
import { Breadcrumb, Crumb } from "../components/breadcrumb.tsx";
import { OrderSteps } from "../components/catalog/order-steps.tsx";
import { ProductGallery } from "../components/catalog/product-gallery.tsx";
import { ProductInformation } from "../components/catalog/product-information.tsx";
import { ProductPurchaseBar } from "../components/catalog/product-purchase-bar.tsx";
import { ProductSuggestions } from "../components/catalog/product-suggestions.tsx";
import { ProductSummary } from "../components/catalog/product-summary.tsx";
import { coverImage } from "../data/catalog.ts";
import { productFacts } from "../lib/product-facts.ts";
import { productTone } from "../lib/product-tone.ts";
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
		const [root, result] = await Promise.all([
			parentMatchPromise,
			getProduct({ data: { slug }, signal }),
		]);
		if (!result) throw notFound();
		const { product, related } = result;
		const category = root.loaderData?.find(
			(c) => c.slug === product.category_slug,
		);
		return { product, related, category };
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
	const { product, related, category } = Route.useLoaderData();
	const { figures, details } = productFacts(product);
	const orderButton = useRef<HTMLDivElement>(null);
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
			<div className="product-layout" data-tone={productTone(product)}>
				<ProductGallery key={product.id} product={product} />
				<div className="min-w-0">
					<ProductSummary
						product={product}
						category={category}
						figures={figures}
						orderButton={orderButton}
					/>
					<ProductInformation details={details} />
				</div>
			</div>
			<OrderSteps />
			<ProductSuggestions title="სხვა მოწყობილობები" products={related} />
			<ProductPurchaseBar
				key={product.id}
				product={product}
				orderButton={orderButton}
			/>
		</section>
	);
}
