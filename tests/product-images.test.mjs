import assert from "node:assert/strict";
import { test } from "node:test";
import { cloudinaryUrl, productImageProps } from "../src/lib/product-images.ts";

const original =
	"https://res.cloudinary.com/demo/image/upload/v123/products/photo.webp";
test("delivery preserves asset version and requests Cloudinary optimization", () => {
	const url = cloudinaryUrl(original, 640);
	assert.equal(
		url,
		"https://res.cloudinary.com/demo/image/upload/c_scale,w_640/f_auto/q_auto/v123/products/photo.webp",
	);
	assert.match(url, /c_scale,w_640/);
	assert.match(url, /f_auto/);
	assert.match(url, /q_auto/);
	assert.match(url, /v123\/products\/photo.webp$/);
	assert.match(cloudinaryUrl(original, 1200, "jpg"), /f_jpg/);
});
test("responsive product and thumbnail variants are explicit", () => {
	const product = productImageProps(original, "50vw");
	assert.equal(product.sizes, "50vw");
	assert.deepEqual(
		product.srcSet
			.split(", ")
			.map((candidate) => Number(candidate.match(/ (\d+)w$/)[1])),
		[160, 240, 320, 400, 480, 640, 800, 960, 1200],
	);
	const thumb = productImageProps(original, "72px", "thumbnail");
	assert.equal(thumb.srcSet.split(", ").length, 2);
	assert.match(thumb.src, /w_160/);
});
test("external, signed and already transformed URLs remain intact", () => {
	for (const url of [
		"/logo.webp",
		"https://example.com/image.jpg",
		original.replace("v123/", "s--signature--/v123/"),
		original.replace("v123/", "w_400/v123/"),
		original.replace("v123/", "c_scale,w_400/v123/"),
		`${original}?token=test`,
	]) {
		assert.equal(cloudinaryUrl(url, 800), url);
		assert.deepEqual(productImageProps(url, "100vw"), { src: url });
	}
});
