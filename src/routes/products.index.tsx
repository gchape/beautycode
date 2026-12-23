import { createFileRoute } from "@tanstack/react-router";
import { Breadcrumb } from "../components/breadcrumb.tsx";
import { CatalogProvider } from "../components/catalog/catalog-state.tsx";
import { CatalogView } from "../components/catalog/catalog-view.tsx";
import { PageIntro } from "../components/layout/page-intro.tsx";
import { parseCatalogSearch } from "../lib/catalog-search.ts";
import { seoHead } from "../lib/seo.ts";
import { getProducts } from "../server/catalog.ts";

export const Route = createFileRoute("/products/")({
	validateSearch: parseCatalogSearch,
	loaderDeps: ({ search }) => ({ q: search.q }),
	loader: ({ deps, abortController: { signal } }) =>
		getProducts({ data: { query: deps.q }, signal }),
	head: ({ match }) =>
		seoHead({
			title: "ყველა პროდუქტი",
			description:
				"აღმოაჩინე Beauty Code-ის პროდუქტები. შეარჩიე კატეგორიით, ფასითა და ფასდაკლებით.",
			path: "/products",
			noindex: Object.values(match.search).some((value) => value !== undefined),
		}),
	component: Catalog,
});

/** Reads no search state itself: filter changes never re-render the page. */
function Catalog() {
	return (
		<section className="site-container page-section">
			<Breadcrumb title="ყველა პროდუქტი" />
			<PageIntro title="ყველა პროდუქტი" />
			<CatalogProvider>
				<CatalogView />
			</CatalogProvider>
		</section>
	);
}
