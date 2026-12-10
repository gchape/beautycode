import type { DatabaseSync } from "node:sqlite";
import type { Category } from "../data/catalog.ts";

export function queryCategories(db: DatabaseSync): Category[] {
	return db
		.prepare(
			`SELECT slug, name, description, icon, sort_order
			 FROM categories
			 ORDER BY sort_order, slug`,
		)
		.all() as unknown as Category[];
}
