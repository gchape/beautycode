import type { CategoryIcon, ProductStatus, StockStatus } from "./labels.ts";

export interface Category {
	slug: string;
	name: string;
	description: string;
	icon: CategoryIcon;
	sort_order: number;
}

export interface ProductImage {
	url: string;
	alt: string;
}

export interface PublicProduct {
	id: number;
	slug: string;
	name: string;
	brand: string;
	category_slug: string;
	description: string;
	price_minor: number;
	sale_price_minor: number | null;
	stock_status: StockStatus;
	meta_description: string;
	features: string[];
	images: ProductImage[];
	created_at: string;
	updated_at: string;
}

export interface AdminProduct extends PublicProduct {
	status: ProductStatus;
}

type Priced = Pick<PublicProduct, "price_minor" | "sale_price_minor">;

/** Category compared on the home page and in /llms.txt. */
export const epilatorCategory = "ეპილატორები";

export const finalPrice = (p: Priced) => p.sale_price_minor ?? p.price_minor;

export const discountPercent = (p: Priced) =>
	p.sale_price_minor !== null &&
	p.price_minor > 0 &&
	p.sale_price_minor < p.price_minor
		? Math.round((1 - p.sale_price_minor / p.price_minor) * 100)
		: 0;

export const coverImage = (p: Pick<PublicProduct, "images">) =>
	p.images[0]?.url ?? null;

const priceFormat = new Intl.NumberFormat("ka-GE", {
	maximumFractionDigits: 2,
});

export const money = (minor: number) => `${priceFormat.format(minor / 100)} ₾`;
