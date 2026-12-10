import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import type { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";
import { readServerEnvironment } from "./config.ts";
import { withTransaction } from "./transaction.ts";

const { MIGRATIONS_DIR } = readServerEnvironment();
const migrationsDir = MIGRATIONS_DIR
	? resolve(MIGRATIONS_DIR)
	: fileURLToPath(new URL("../../migrations/", import.meta.url));

const migrations = readdirSync(migrationsDir)
	.filter((file) => file.endsWith(".sql"))
	.sort();

export const latestSchemaVersion = migrations.length;

export function catalogSchemaVersion(db: DatabaseSync) {
	const version = Number(db.prepare("PRAGMA user_version").get()?.user_version);
	if (!version) return 0;
	// The old migration history also used versions 1–3. Their catalog
	// shapes differ even when the version numbers match.
	const compatible = db
		.prepare(`
		SELECT 1 WHERE EXISTS (SELECT 1 FROM sqlite_schema WHERE type='table' AND name='admin_audit_log')
		AND (? < 2 OR NOT EXISTS (SELECT 1 FROM pragma_table_info('products') WHERE name='sku'))
		AND (? < 3 OR NOT EXISTS (SELECT 1 FROM pragma_table_info('categories') WHERE name='is_active'))
	`)
		.get(version, version);
	if (version > latestSchemaVersion || !compatible)
		throw new Error(
			"Unsupported database schema version or migration history. Use a fresh database for the consolidated schema.",
		);
	return version;
}

export function migrateDatabase(db: DatabaseSync) {
	withTransaction(db, () => {
		const current = catalogSchemaVersion(db);

		for (let version = current; version < latestSchemaVersion; version++) {
			db.exec(readFileSync(join(migrationsDir, migrations[version]), "utf8"));
			db.exec(`PRAGMA user_version = ${version + 1}`);
		}
	});
}
