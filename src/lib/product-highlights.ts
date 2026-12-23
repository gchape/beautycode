import type { PublicProduct } from "../data/catalog.ts";

export const productWarranty = (product: Pick<PublicProduct, "features">) =>
	product.features.find((feature) => /გარანტია/.test(feature));

export const productHighlights = (product: Pick<PublicProduct, "features">) =>
	product.features
		.filter((feature) => !/გარანტია|მიწოდება/.test(feature))
		.slice(0, 3);
