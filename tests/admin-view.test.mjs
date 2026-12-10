import assert from "node:assert/strict";
import { test } from "node:test";
import { adminSearchSchema } from "../src/lib/admin/admin-search.ts";
import {
	auditActionLabel,
	clockTime,
	dayLabel,
	groupAuditByDay,
	parseAuditTime,
} from "../src/lib/admin/audit-format.ts";

test("admin URL state accepts known tabs and drops junk", () => {
	assert.deepEqual(adminSearchSchema.parse({ tab: "categories", edit: "x" }), {
		tab: "categories",
		edit: "x",
	});
	assert.deepEqual(adminSearchSchema.parse({ edit: 6 }), { edit: 6 });
	assert.deepEqual(adminSearchSchema.parse({ tab: "nope", edit: "" }), {
		tab: undefined,
		edit: undefined,
	});
});

test("audit times parse from ISO and SQLite formats in Tbilisi time", () => {
	const iso = parseAuditTime("2026-11-10T20:46:10.308Z");
	assert.equal(iso, parseAuditTime("2026-11-10 20:46:10.308"));
	assert.equal(parseAuditTime("garbage"), null);
	// 20:46 UTC is 00:46 the next day in Tbilisi (UTC+4).
	assert.equal(clockTime(iso), "00:46");
	const now = Date.parse("2026-11-11T08:00:00Z");
	assert.equal(dayLabel(iso, now), "დღეს");
	assert.equal(dayLabel(iso, now + 86_400_000), "გუშინ");
	assert.equal(dayLabel(iso, now + 3 * 86_400_000), "11 ნოემბერი");
	assert.equal(
		dayLabel(Date.parse("2025-03-02T10:00:00Z"), now),
		"2 მარტი, 2025",
	);
});

test("audit entries group by day and read in Georgian", () => {
	const entry = (id, created_at, action = "update", entity = "product") => ({
		id,
		username: "dev",
		action,
		entity,
		entity_id: String(id),
		created_at,
	});
	const now = Date.parse("2026-11-11T08:00:00Z");
	const days = groupAuditByDay(
		[
			entry(3, "2026-11-11T07:00:00Z"),
			// 21:00 UTC on the 10th is already the 11th in Tbilisi.
			entry(2, "2026-11-10T21:00:00Z"),
			entry(1, "2026-11-10T10:00:00Z", "backup", "database"),
		],
		now,
	);
	assert.deepEqual(
		days.map((day) => [day.label, day.entries.map(({ id }) => id)]),
		[
			["დღეს", [3, 2]],
			["გუშინ", [1]],
		],
	);
	assert.equal(auditActionLabel(days[1].entries[0]), "შეიქმნა სარეზერვო ასლი");
	assert.equal(
		auditActionLabel({ action: "delete", entity: "x" }),
		"delete · x",
	);
});
