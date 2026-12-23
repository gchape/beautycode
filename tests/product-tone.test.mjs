import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { productTone, productTones } from "../src/lib/product-tone.ts";

test("a product keeps one tone and consecutive products differ", () => {
	assert.equal(productTone({ id: 3 }), productTone({ id: 3 }));
	const run = productTones.map((_, index) => productTone({ id: index + 1 }));
	assert.equal(new Set(run).size, productTones.length);
	assert.equal(productTone({ id: productTones.length + 1 }), run[0]);
});

test("every tone has a backdrop colour", async () => {
	const css = await readFile(
		new URL("../src/styles/tokens.css", import.meta.url),
		"utf8",
	);
	for (const tone of productTones)
		assert.match(css, new RegExp(`\\[data-tone="${tone}"\\]`));
});
