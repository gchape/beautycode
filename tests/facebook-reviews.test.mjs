import assert from "node:assert/strict";
import { test } from "node:test";
import {
	getFacebookReviews,
	parseReviews,
	shortName,
} from "../src/server/facebook-reviews.ts";

test("keeps positive written reviews, newest first, with private names", () => {
	const summary = parseReviews(
		{ overall_star_rating: 4.9, rating_count: 87 },
		{
			data: [
				{
					created_time: "2025-01-10T10:00:00+0000",
					recommendation_type: "positive",
					review_text: "  ძალიან კმაყოფილი ვარ, სწრაფი მიწოდება.  ",
					reviewer: { name: "ნინო გელაშვილი" },
				},
				{
					created_time: "2026-03-02T10:00:00+0000",
					recommendation_type: "positive",
					review_text: "შესანიშნავი ეპილატორი, გირჩევთ ყველას.",
				},
				{
					created_time: "2026-04-01T10:00:00+0000",
					recommendation_type: "negative",
					review_text: "ეს უარყოფითი შეფასებაა და არ ჩანს.",
				},
				{
					created_time: "2026-05-01T10:00:00+0000",
					recommendation_type: "positive",
					review_text: "კარგი",
				},
				{
					recommendation_type: "positive",
					review_text: "თარიღის გარეშე ტექსტი",
				},
			],
		},
	);
	assert.equal(summary.rating, 4.9);
	assert.equal(summary.count, 87);
	assert.deepEqual(
		summary.reviews.map(({ text, author }) => [text, author]),
		[
			["შესანიშნავი ეპილატორი, გირჩევთ ყველას.", null],
			["ძალიან კმაყოფილი ვარ, სწრაფი მიწოდება.", "ნინო გ."],
		],
	);
	assert.match(summary.reviews[0].date, /2026/);
});

test("tolerates empty or malformed Graph responses", () => {
	assert.deepEqual(parseReviews(null, { data: "nope" }), {
		rating: null,
		count: null,
		reviews: [],
	});
	assert.equal(shortName("  "), null);
	assert.equal(shortName("Ana"), "Ana");
});

test("stays off without page credentials", async () => {
	const saved = { ...process.env };
	delete process.env.FACEBOOK_PAGE_ID;
	delete process.env.FACEBOOK_PAGE_ACCESS_TOKEN;
	try {
		assert.equal(await getFacebookReviews(), null);
	} finally {
		Object.assign(process.env, saved);
	}
});
