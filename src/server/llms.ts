import {
	type Category,
	discountPercent,
	epilatorCategory,
	finalPrice,
	money,
	type PublicProduct,
} from "../data/catalog.ts";
import { faq } from "../data/faq.ts";
import { stockLabels } from "../data/labels.ts";
import { site } from "../data/site.ts";
import { compareEpilators } from "../lib/epilator-comparison.ts";
import { absoluteUrl, categoryPath, productPath } from "../lib/seo.ts";
import type { ReviewSummary } from "./facebook-reviews.ts";

const link = (label: string, path: string) =>
	`[${label.replace(/[[\]]/g, "")}](${absoluteUrl(path)})`;

const oneLine = (text: string) => text.replace(/\s+/g, " ").trim();

function productLine(product: PublicProduct) {
	const price = finalPrice(product);
	const discount = discountPercent(product);
	const pricing = discount
		? `${money(price)} (ფასდაკლებამდე ${money(product.price_minor)}, −${discount}%)`
		: money(price);
	const features = product.features.length
		? ` მახასიათებლები: ${product.features.map(oneLine).join("; ")}.`
		: "";
	return `- ${link(product.name, productPath(product.slug))}: ${pricing} · ${stockLabels[product.stock_status]}. ${oneLine(product.description)}${features}`;
}

function comparisonSection(products: PublicProduct[]) {
	const epilators = products.filter(
		(product) => product.category_slug === epilatorCategory,
	);
	const { advantages, shared } = compareEpilators(epilators);
	if (!advantages.length) return [];
	return [
		"## რომელი ეპილატორი ავირჩიო?",
		"",
		"რომელი მოდელი სჯობს, იმის მიხედვით, რა არის მყიდველისთვის მთავარი:",
		"",
		...advantages.map(
			({ priority, winner, reason }) =>
				`- ${priority}: ${link(epilators[winner].name, productPath(epilators[winner].slug))} (${reason})`,
		),
		...(shared.length
			? [
					`- ${epilators.length === 2 ? "ორივეს" : "ყველას"} აქვს: ${shared.join(", ")}`,
				]
			: []),
		"",
	];
}

/**
 * /llms.txt (https://llmstxt.org): a plain Markdown brief that AI assistants
 * and answer engines can quote: who sells, what, at what price, and the
 * terms. Built from live catalog data and the same FAQ shown on the site.
 */
export function llmsTxt(
	categories: Category[],
	products: PublicProduct[],
	reviews?: Pick<ReviewSummary, "rating" | "count"> | null,
) {
	const catalog = categories.flatMap((category) => {
		const items = products.filter(
			(product) => product.category_slug === category.slug,
		);
		if (!items.length) return [];
		return [
			`### ${link(category.name, categoryPath(category.slug))}`,
			"",
			...(category.description ? [oneLine(category.description), ""] : []),
			...items.map(productLine),
			"",
		];
	});

	return [
		`# ${site.name}`,
		"",
		"> Beauty Code — ონლაინ მაღაზია საქართველოში: IPL ეპილატორები, სახის, თმისა და სკალპის, ასევე პირის ღრუს მოვლის მოწყობილობები სახლში გამოსაყენებლად. მიწოდება უფასოა მთელ საქართველოში, შეკვეთა ხდება ჩატით.",
		"",
		"Beauty Code is an online store in Georgia selling at-home beauty and personal-care devices: IPL hair-removal epilators, facial, hair and scalp, and oral-care devices. The site is in Georgian (ka). Prices are in Georgian lari (GEL, ₾) and already include current discounts. Delivery is free across Georgia; orders are placed through the site chat.",
		"",
		`- გამყიდველი: ${site.company.name}, ${site.company.taxId}, ${site.company.address}`,
		`- ტელეფონი: ${site.phone.e164}`,
		`- ელფოსტა: ${site.email}`,
		`- გადახდა: საბანკო გადარიცხვა ან ნაღდი ანგარიშსწორება კურიერთან`,
		...(reviews?.rating
			? [
					`- მომხმარებლების შეფასება: ${reviews.rating}/5 Facebook-ზე${reviews.count ? ` (${reviews.count} შეფასება)` : ""}, [ყველა შეფასება](${site.facebookReviews})`,
				]
			: []),
		`- სოციალური ქსელები: ${site.socials.map(({ name, href }) => `[${name}](${href})`).join(", ")}`,
		"",
		"## პროდუქტები",
		"",
		...catalog,
		...comparisonSection(products),
		"## ხშირად დასმული კითხვები",
		"",
		...faq.flatMap(({ question, answer }) => [
			`### ${question}`,
			"",
			answer,
			"",
		]),
		"## პირობები",
		"",
		`- ${link("მიწოდება", "/delivery")}: უფასო მიწოდება თბილისში, რეგიონებსა და სოფლებში; დამუშავება 2 დღეში, მიწოდება დამუშავებიდან 10 დღეში.`,
		`- ${link("დაბრუნების პირობები", "/returns")}: 14 დღე დაბრუნებისთვის მიზეზის მითითების გარეშე; თანხა ბრუნდება 14 დღეში.`,
		`- ${link("წესები და პირობები", "/terms")}: გამყიდველის რეკვიზიტები და კანონით გათვალისწინებული გარანტია.`,
		"",
		"## Optional",
		"",
		`- ${link("ყველა პროდუქტი", "/products")}`,
		`- ${link("Sitemap", "/sitemap.xml")}`,
		"",
	].join("\n");
}
