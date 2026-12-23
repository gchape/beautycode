import assert from "node:assert/strict";
import { test } from "node:test";
import {
	comparisonValue,
	epilatorComparisonFields,
} from "../src/lib/epilator-specs.ts";
import { productFacts } from "../src/lib/product-facts.ts";

test("numbers become figures and every other feature stays a detail", () => {
	assert.deepEqual(
		productFacts({
			features: [
				"1 მილიონი იმპულსი",
				"სიმძლავრის 9 დონე",
				"2 თავაკი და დამცავი სათვალე",
				"მოყინვის ფუნქცია",
				"HR — ეპილაციის რეჟიმი",
				"5-წლიანი ოფიციალური გარანტია",
				"უფასო საკურიერო მიწოდება",
			],
		}),
		{
			figures: [
				{ value: "1 მლნ", label: "იმპულსი" },
				{ value: "9", label: "სიმძლავრის დონე" },
				{ value: "2", label: "თავაკი და დამცავი სათვალე" },
				{ value: "5 წელი", label: "ოფიციალური გარანტია" },
			],
			// Delivery is stated once for every product, so it is left out here.
			details: [
				{ text: "მოყინვის ფუნქცია" },
				{ code: "HR", text: "ეპილაციის რეჟიმი" },
			],
		},
	);
});

test("units and ratings keep their meaning; ambiguous numbers stay text", () => {
	const figure = (feature) => productFacts({ features: [feature] }).figures[0];
	assert.deepEqual(figure("630 ნმ სინათლე"), {
		value: "630 ნმ",
		label: "სინათლე",
	});
	assert.deepEqual(figure("IPX7 წყალგამძლეობა"), {
		value: "IPX7",
		label: "წყალგამძლეობა",
	});
	assert.deepEqual(figure("1200 პულსი წუთში"), {
		value: "1200",
		label: "პულსი წუთში",
	});
	for (const feature of [
		"შრატის განაწილების 8-ბურთიანი სისტემა",
		"IR — 3 ფერის LED რეჟიმი",
		"Smart სენსორი",
	])
		assert.equal(figure(feature), undefined);
	assert.deepEqual(productFacts({ features: [] }), {
		figures: [],
		details: [],
	});
});

test("comparison reads edited specifications without inventing missing accessories", () => {
	const product = {
		features: [
			"სიმძლავრის 9 დონე",
			"2 თავაკი და დამცავი სათვალე",
			"HR — ეპილაციის რეჟიმი",
			"SC — კანის მოვლის რეჟიმი",
		],
	};
	const value = (label) =>
		comparisonValue(
			product,
			epilatorComparisonFields.find((field) => field.label === label).pattern,
		);
	assert.equal(value("სიმძლავრე"), "სიმძლავრის 9 დონე");
	assert.equal(value("კომპლექტაცია"), "2 თავაკი და დამცავი სათვალე");
	assert.equal(
		value("რეჟიმები"),
		"HR — ეპილაციის რეჟიმი\nSC — კანის მოვლის რეჟიმი",
	);
	assert.equal(value("გაგრილება"), "");
});
