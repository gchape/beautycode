import assert from "node:assert/strict";
import { test } from "node:test";
import { faq } from "../src/data/faq.ts";
import { faqData } from "../src/lib/seo.ts";
import { llmsTxt } from "../src/server/llms.ts";

const categories = [
	{ slug: "ეპილატორები", name: "ეპილატორები", description: "გლუვი კანისთვის" },
	{ slug: "empty", name: "ცარიელი", description: "" },
];
const product = (overrides) => ({
	id: 1,
	slug: "ipl-epilator",
	name: "IPL ეპილატორი",
	category_slug: "ეპილატორები",
	description: "IPL ეპილატორი\nსახლის პირობებში.",
	price_minor: 30000,
	sale_price_minor: 14900,
	stock_status: "in_stock",
	features: ["სიმძლავრის 5 დონე", "გაგრილების ფუნქცია"],
	images: [],
	...overrides,
});

test("llms.txt follows the llmstxt.org layout with live catalog facts", () => {
	const text = llmsTxt(categories, [
		product(),
		product({
			id: 2,
			slug: "premium",
			name: "პრემიუმ [IPL]",
			price_minor: 84000,
			sale_price_minor: 44900,
			features: ["სიმძლავრის 9 დონე", "მოყინვის ფუნქცია"],
		}),
	]);
	const lines = text.split("\n");
	assert.equal(lines[0], "# Beauty Code");
	assert.match(lines[2], /^> /);
	assert.match(
		text,
		/- \[IPL ეპილატორი\]\(http[^)]+\/products\/ipl-epilator\): 149\s₾ \(ფასდაკლებამდე 300\s₾, −50%\) · მარაგშია\. IPL ეპილატორი სახლის პირობებში\./,
	);
	// Link text cannot break Markdown.
	assert.match(text, /\[პრემიუმ IPL\]\(/);
	// Categories without products are left out.
	assert.doesNotMatch(text, /ცარიელი/);
	assert.match(
		text,
		/- მეტი სიმძლავრე: \[პრემიუმ IPL\]\([^)]+\) \(სიმძლავრის 9 დონე\)/,
	);
	for (const { question } of faq) assert.ok(text.includes(`### ${question}`));
	assert.ok(text.endsWith("\n"));
});

test("FAQ structured data mirrors the visible answers", () => {
	const data = faqData(faq);
	assert.equal(data["@type"], "FAQPage");
	assert.equal(data.mainEntity.length, faq.length);
	assert.deepEqual(data.mainEntity[0], {
		"@type": "Question",
		name: faq[0].question,
		acceptedAnswer: { "@type": "Answer", text: faq[0].answer },
	});
});

test("llms.txt states the Facebook rating only when there is one", () => {
	assert.match(
		llmsTxt(categories, [product()], { rating: 4.9, count: 87 }),
		/- მომხმარებლების შეფასება: 4\.9\/5 Facebook-ზე \(87 შეფასება\)/,
	);
	assert.doesNotMatch(llmsTxt(categories, [product()], null), /შეფასება:/);
});
