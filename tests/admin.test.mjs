import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { readProductForm } from "../src/lib/admin/product-form.ts";
import { gelToMinor, productInput } from "../src/lib/admin/schemas.ts";
import { requireAdmin } from "../src/server/admin/auth.ts";
import { saveCategory, saveProduct } from "../src/server/admin/repository.ts";
import { migrateDatabase } from "../src/server/migrations.ts";
import { getAdminProduct } from "../src/server/products.ts";

const cleanser =
	"https://res.cloudinary.com/test/image/upload/v1/face-cleanser.png";
const kit = "https://res.cloudinary.com/test/image/upload/v1/ipl-kit.png";

function database() {
	const db = new DatabaseSync(":memory:");
	db.exec("PRAGMA foreign_keys=ON");
	migrateDatabase(db);
	return db;
}
const product = {
	name: "ახალი მოწყობილობა",
	brand: "Beauty",
	category_slug: "კანის-მოვლა",
	description: "აღწერა",
	price_minor: 1999,
	sale_price_minor: 1500,
	status: "draft",
	stock_status: "in_stock",
	meta_description: "",
	features: ["რეჟიმი"],
	images: [{ url: cleanser, alt: "ვაკუუმი" }],
};

test("admin requires a proxy identity and same-origin writes", () => {
	const origin = process.env.SITE_URL || "https://shop.example.com";
	const request = (method, headers = {}) =>
		new Request(`${origin}/admin/api/products`, { method, headers });
	assert.throws(
		() => requireAdmin(request("GET")),
		(error) => error.status === 401,
	);
	assert.equal(
		requireAdmin(request("GET", { "x-remote-user": "owner" })),
		"owner",
	);
	assert.throws(
		() => requireAdmin(request("POST", { "x-remote-user": "owner" })),
		(error) => error.status === 403,
	);
	assert.throws(
		() =>
			requireAdmin(
				request("POST", {
					"x-remote-user": "owner",
					origin: "https://attacker.example",
				}),
			),
		(error) => error.status === 403,
	);
	assert.equal(
		requireAdmin(request("POST", { "x-remote-user": "owner", origin })),
		"owner",
	);
});

test("product edits preserve slugs, exact prices, gallery order and search synchronization", () => {
	const db = database();
	try {
		const first = saveProduct(db, product, "owner");
		const second = saveProduct(db, product, "owner");
		assert.notEqual(first.slug, second.slug);
		const edited = saveProduct(
			db,
			{
				...product,
				id: first.id,
				name: "შეცვლილი დასახელება",
				status: "published",
				sale_price_minor: 0,
				images: [{ url: kit, alt: "ნაკრები" }],
			},
			"editor",
		);
		assert.equal(edited.slug, first.slug);
		const rows = [getAdminProduct(db, first.id)];
		assert.equal(rows[0].sale_price_minor, 0);
		assert.equal(rows[0].images[0].url, kit);
		assert.equal(rows[0].images.length, 1);
		assert.throws(() =>
			saveProduct(
				db,
				{
					...product,
					id: first.id,
					images: [...product.images, { url: kit, alt: "" }],
				},
				"editor",
			),
		);
		assert.deepEqual(rows[0].features, ["რეჟიმი"]);
		assert.equal(
			db
				.prepare("SELECT rowid FROM products_fts WHERE products_fts MATCH ?")
				.all('"შეცვლილი"*').length,
			1,
		);
		assert.equal(
			db
				.prepare(
					"SELECT username FROM admin_audit_log ORDER BY id DESC LIMIT 1",
				)
				.get().username,
			"editor",
		);
		assert.throws(() =>
			saveProduct(db, { ...product, sale_price_minor: 999999 }, "owner"),
		);
		assert.throws(() =>
			saveProduct(
				db,
				{ ...product, images: [{ url: "javascript:alert(1)", alt: "bad" }] },
				"owner",
			),
		);
		assert.throws(
			() => saveProduct(db, { ...product, category_slug: "missing" }, "owner"),
			(error) => error.status === 400,
		);
		assert.throws(
			() => saveProduct(db, { ...product, id: 999999 }, "owner"),
			(error) => error.status === 404,
		);
	} finally {
		db.close();
	}
});

test("image URLs must be HTTPS; local and unsafe paths are rejected", () => {
	const accepts = (url) =>
		productInput.safeParse({ ...product, images: [{ url, alt: "x" }] }).success;
	assert.equal(accepts(cleanser), true);
	for (const bad of [
		"/uploads/550e8400-e29b-41d4-a716-446655440000.webp",
		"/images/face-cleanser-cutout.png",
		"http://example.com/a.png",
		"javascript:alert(1)",
	])
		assert.equal(accepts(bad), false);
});

test("metadata and caption edits preserve legacy galleries and detect a changed cover", () => {
	const db = database();
	try {
		const { id } = saveProduct(db, product, "owner");
		const legacyUrl = "/uploads/legacy.webp";
		db.prepare("UPDATE product_images SET url=? WHERE product_id=?").run(
			legacyUrl,
			id,
		);
		db.prepare(
			"INSERT INTO product_images(product_id,url,alt,sort_order) VALUES(?,?,?,1)",
		).run(id, kit, "Kit");
		const edit = { ...product, id, images: undefined, name: "Updated" };
		saveProduct(db, edit, "owner");
		saveProduct(
			db,
			{ ...edit, image_caption: { url: legacyUrl, alt: "Cover" } },
			"owner",
		);
		assert.deepEqual(getAdminProduct(db, id).images, [
			{ url: legacyUrl, alt: "Cover" },
			{ url: kit, alt: "Kit" },
		]);
		assert.throws(
			() =>
				saveProduct(
					db,
					{
						...edit,
						name: "Stale",
						image_caption: { url: cleanser, alt: "Old cover" },
					},
					"owner",
				),
			(error) => error.status === 409,
		);
		assert.equal(getAdminProduct(db, id).name, "Updated");
		saveProduct(db, { ...edit, images: [] }, "owner");
		assert.deepEqual(getAdminProduct(db, id).images, []);
		assert.throws(() => saveProduct(db, { ...edit, id: undefined }, "owner"));
	} finally {
		db.close();
	}
});

test("categories can be reordered and renamed without changing slugs", () => {
	const db = database();
	try {
		const input = {
			name: "ტესტის კატეგორია",
			description: "აღწერა",
			icon: "smile",
			sort_order: 4,
		};
		const { slug } = saveCategory(db, input, "owner");
		saveCategory(
			db,
			{ ...input, slug, name: "სხვა სახელი", sort_order: 0 },
			"owner",
		);
		const row = db.prepare("SELECT * FROM categories WHERE slug=?").get(slug);
		assert.equal(row.name, "სხვა სახელი");
		assert.equal(Object.hasOwn(row, "is_active"), false);
		assert.equal(row.sort_order, 0);
	} finally {
		db.close();
	}
});

test("GEL input converts exactly to tetri and rejects extra decimal places", () => {
	assert.equal(gelToMinor("19.99"), 1999);
	assert.equal(gelToMinor("0.01"), 1);
	assert.throws(() => gelToMinor("19.999"));
	assert.throws(() => gelToMinor("-1"));
});

test("product form preserves zero sale prices and normalizes optional fields", () => {
	const form = new FormData();
	for (const [key, value] of Object.entries({
		name: " Product ",
		brand: "Brand",
		category_slug: "skin",
		description: " Details ",
		price: "19.99",
		sale_price: "0",
		stock_status: "in_stock",
		status: "draft",
		features: " First \n\n Second ",
	}))
		form.set(key, value);
	const result = readProductForm(form, product.images, 12);
	assert.equal(result.id, 12);
	assert.equal(result.name, "Product");
	assert.equal(result.price_minor, 1999);
	assert.equal(result.sale_price_minor, 0);
	assert.deepEqual(result.features, ["First", "Second"]);
	assert.deepEqual(result.images, product.images);
	form.set("sale_price", "");
	assert.equal(readProductForm(form, []).sale_price_minor, null);
	form.set("price", "1.999");
	assert.throws(() => readProductForm(form, []));
});
