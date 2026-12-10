import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const policies = JSON.parse(
	readFileSync(new URL("../src/data/policies.json", import.meta.url), "utf8"),
);

test("policy bodies never repeat the page title as a heading", () => {
	for (const [page, { title, paragraphs }] of Object.entries(policies)) {
		const repeated = paragraphs.some(
			(paragraph) => paragraph.heading && paragraph.text.trim() === title,
		);
		assert.equal(repeated, false, `${page} repeats its title`);
	}
});
