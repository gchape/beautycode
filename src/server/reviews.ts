import { createServerFn } from "@tanstack/react-start";

/** Facebook page reviews for the storefront; null when not configured. */
export const getReviews = createServerFn({ method: "GET" }).handler(
	async () => {
		const { getFacebookReviews } = await import("./facebook-reviews.ts");
		return getFacebookReviews();
	},
);
