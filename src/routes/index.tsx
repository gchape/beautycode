import { createFileRoute } from "@tanstack/react-router";
import { BrandStory } from "../components/home/brand-story.tsx";
import { CategoryShowcase } from "../components/home/category-showcase.tsx";
import { CustomerReviews } from "../components/home/customer-reviews.tsx";
import { EpilatorComparison } from "../components/home/epilator-comparison.tsx";
import { FeaturedProducts } from "../components/home/featured-products.tsx";
import { HomeFaq } from "../components/home/home-faq.tsx";
import { HomeHero } from "../components/home/home-hero.tsx";
import { faq } from "../data/faq.ts";
import { site } from "../data/site.ts";
import { absoluteUrl, faqData, seoHead } from "../lib/seo.ts";
import { getHomeProducts } from "../server/catalog.ts";
import { getReviews } from "../server/reviews.ts";

export const Route = createFileRoute("/")({
	// Reviews load beside the catalog; they resolve to null on any failure.
	loader: async ({ abortController: { signal } }) => {
		const [products, reviews] = await Promise.all([
			getHomeProducts({ signal }),
			getReviews({ signal }),
		]);
		return { ...products, reviews };
	},
	component: Home,
	head: () =>
		seoHead({
			title: "ეპილატორები და სილამაზის მოვლის მოწყობილობები",
			description:
				"Beauty Code. ეპილატორები, სახის, თმისა და პირის ღრუს მოვლის მოწყობილობები. შეარჩიე პროდუქტი, მოგვწერე ჩატში და ისარგებლე უფასო მიწოდებით საქართველოში.",
			path: "/",
			// One linked graph: who sells, the site, and the answers on this page.
			data: {
				"@context": "https://schema.org",
				"@graph": [
					{
						"@type": "Organization",
						"@id": absoluteUrl("/#organization"),
						name: site.name,
						url: absoluteUrl("/"),
						logo: absoluteUrl("/logo.webp"),
						telephone: site.phone.e164,
						email: site.email,
						legalName: site.company.name,
						sameAs: site.socials.map(({ href }) => href),
						address: {
							"@type": "PostalAddress",
							streetAddress: "ვაჟა-ფშაველას 32",
							addressLocality: "თბილისი",
							addressCountry: "GE",
						},
					},
					{
						"@type": "WebSite",
						"@id": absoluteUrl("/#website"),
						name: site.name,
						url: absoluteUrl("/"),
						inLanguage: "ka",
						publisher: { "@id": absoluteUrl("/#organization") },
					},
					{ ...faqData(faq), "@id": absoluteUrl("/#faq") },
				],
			},
		}),
});

function Home() {
	const { featured, epilators, reviews } = Route.useLoaderData();
	return (
		<>
			<HomeHero products={epilators} />
			<FeaturedProducts products={featured} />
			<CategoryShowcase products={featured} />
			<EpilatorComparison products={epilators} />
			<CustomerReviews summary={reviews} />
			<BrandStory products={featured} />
			<HomeFaq />
		</>
	);
}
