import assert from "node:assert/strict";
import { test } from "node:test";
import { databasePath } from "../src/server/config.ts";

test("development uses a separate database unless DB_PATH is set", (t) => {
	const env = { ...process.env };
	t.after(() => {
		process.env = env;
	});
	process.env.NODE_ENV = "development";
	delete process.env.DB_PATH;
	assert.equal(databasePath(), "data-dev/beautycode.db");
	process.env.DB_PATH = "/tmp/storefront.db";
	assert.equal(databasePath(), "/tmp/storefront.db");
});
