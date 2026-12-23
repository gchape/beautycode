import type { PublicProduct } from "../data/catalog.ts";

/** Backdrop colours, defined in styles/tokens.css as `[data-tone]`. */
export const productTones = [
	"sage",
	"peach",
	"blush",
	"mauve",
	"mist",
	"honey",
] as const;

type ProductTone = (typeof productTones)[number];

/**
 * Every product owns one backdrop, wherever it appears. Derived from its id,
 * so it never changes and neighbours in the catalog differ.
 */
export const productTone = ({ id }: Pick<PublicProduct, "id">): ProductTone =>
	productTones[Math.abs(id - 1) % productTones.length];
