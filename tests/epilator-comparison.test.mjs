import assert from "node:assert/strict";
import { test } from "node:test";
import { compareEpilators } from "../src/lib/epilator-comparison.ts";

const premium = {
	price_minor: 84000,
	sale_price_minor: 44900,
	features: [
		"1 მილიონი იმპულსი",
		"სიმძლავრის 9 დონე",
		"2 თავაკი და დამცავი სათვალე",
		"მოყინვის ფუნქცია",
		"HR — ეპილაციის რეჟიმი",
		"SC — კანის მოვლის რეჟიმი",
		"RA — აკნეს საწინააღმდეგო რეჟიმი",
		"5-წლიანი ოფიციალური გარანტია",
	],
};
const basic = {
	price_minor: 30000,
	sale_price_minor: 14900,
	features: [
		"1 მილიონი იმპულსი",
		"Smart სენსორი",
		"გაგრილების ფუნქცია",
		"ავტომატური რეჟიმი",
		"სიმძლავრის 5 დონე",
		"5-წლიანი გარანტია",
	],
};

test("each priority names one winner with its evidence", () => {
	const { advantages } = compareEpilators([premium, basic]);
	const byKey = Object.fromEntries(advantages.map((a) => [a.key, a]));
	assert.deepEqual(Object.keys(byKey), ["price", "power", "kit", "modes"]);
	assert.equal(byKey.price.winner, 1);
	assert.equal(byKey.price.reason, "300\u00a0₾\u2011ით იაფია");
	assert.equal(byKey.power.winner, 0);
	assert.equal(byKey.power.reason, "სიმძლავრის 9 დონე");
	assert.equal(byKey.kit.reason, "2 თავაკი და დამცავი სათვალე");
	assert.equal(byKey.modes.reason, "3 რეჟიმი");
});

test("rows show every product's value, without codes or repeated labels", () => {
	const { rows } = compareEpilators([premium, basic]);
	assert.deepEqual(
		rows.map(({ key }) => key),
		["power", "kit", "modes"],
	);
	const [power, kit, modes] = rows;
	assert.deepEqual(power.values, [["9 დონე"], ["5 დონე"]]);
	assert.deepEqual(kit.values, [["2 თავაკი და დამცავი სათვალე"], []]);
	assert.deepEqual(modes.values, [
		["ეპილაციის", "კანის მოვლის", "აკნეს საწინააღმდეგო"],
		["ავტომატური"],
	]);
});

test("specs at the same level are shared once, in the shortest wording", () => {
	const { shared } = compareEpilators([premium, basic]);
	assert.deepEqual(shared, [
		"1 მილიონი იმპულსი",
		// "Freezing" and "cooling" are not the same promise: use the general name.
		"გაგრილება",
		"5-წლიანი გარანტია",
	]);
});

test("ties and single products produce no winner", () => {
	assert.deepEqual(compareEpilators([basic]), {
		advantages: [],
		rows: [],
		shared: [],
	});
	const { advantages } = compareEpilators([basic, { ...basic }]);
	assert.deepEqual(advantages, []);
});
