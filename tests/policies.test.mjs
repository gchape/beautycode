import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";

const directory = new URL("../src/data/policies/", import.meta.url);

test("policy bodies never repeat the page title as a heading", () => {
	const files = readdirSync(directory);
	assert.deepEqual(files.sort(), [
		"delivery.json",
		"returns.json",
		"terms.json",
	]);
	for (const file of files) {
		const { title, paragraphs } = JSON.parse(
			readFileSync(new URL(file, directory), "utf8"),
		);
		const repeated = paragraphs.some(
			(paragraph) => paragraph.heading && paragraph.text.trim() === title,
		);
		assert.equal(repeated, false, `${file} repeats its title`);
	}
});
