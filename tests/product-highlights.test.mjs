import assert from "node:assert/strict";
import { test } from "node:test";
import {
	productHighlights,
	productWarranty,
} from "../src/lib/product-highlights.ts";

test("purchase highlights keep product facts separate from delivery and warranty", () => {
	const product = {
		features: [
			"უფასო მიწოდება",
			"5-წლიანი გარანტია",
			"1 მილიონი იმპულსი",
			"სიმძლავრის 5 დონე",
			"გაგრილების ფუნქცია",
			"ავტომატური რეჟიმი",
		],
	};
	assert.deepEqual(productHighlights(product), [
		"1 მილიონი იმპულსი",
		"სიმძლავრის 5 დონე",
		"გაგრილების ფუნქცია",
	]);
	assert.equal(productWarranty(product), "5-წლიანი გარანტია");
});
