import type { MouseEvent } from "react";
import { productImageProps } from "./product-images.ts";

/**
 * Product image "expand" between a product link and the product page.
 *
 * The router already wraps storefront navigations in a view transition (see
 * router.tsx). Giving the clicked image frame and the product page's main
 * frame the same view-transition-name makes the browser morph one into the
 * other; the motion itself lives in animation.css.
 *
 * Only the clicked frame is named, at click time: the same product can be on
 * a page several times (hero, featured, comparison), and duplicate names
 * would cancel the transition outright.
 */
export const productImageTransition = "product-image";

/** Matches the main image on the product page, so warming hits its cache. */
export const gallerySizes =
	"(max-width: 639px) calc(100vw - 80px), (max-width: 800px) calc(100vw - 96px), (max-width: 1099px) calc((100vw - 96px) / 2 - 48px), (max-width: 1319px) calc((100vw - 128px) / 2 - 48px), 548px";

const FRAME = "[data-product-frame]";
const warmed = new Set<string>();

/** Start fetching the product page's main image before the click lands. */
function warmGalleryImage(url: string | undefined) {
	if (!url || warmed.has(url)) return;
	warmed.add(url);
	const { src, srcSet, sizes } = productImageProps(url, gallerySizes);
	const image = new Image();
	if (sizes) image.sizes = sizes;
	if (srcSet) image.srcset = srcSet;
	image.src = src;
}

function nameFrame(link: HTMLElement) {
	const frame =
		link.querySelector<HTMLElement>(FRAME) ??
		link.closest("[data-product]")?.querySelector<HTMLElement>(FRAME);
	if (!frame) return;
	for (const named of document.querySelectorAll<HTMLElement>(FRAME))
		named.style.viewTransitionName = "";
	frame.style.viewTransitionName = productImageTransition;
}

/** Spread onto any link to a product page whose card shows its image. */
export function productLinkMotion(imageUrl: string | undefined) {
	const warm = () => warmGalleryImage(imageUrl);
	return {
		onPointerEnter: warm,
		onFocus: warm,
		onClick: (event: MouseEvent<HTMLElement>) => nameFrame(event.currentTarget),
	};
}
