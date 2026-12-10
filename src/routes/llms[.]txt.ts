import { createFileRoute } from "@tanstack/react-router";
import { queryCategories } from "../server/categories.ts";
import { getDatabase } from "../server/database.ts";
import { getFacebookReviews } from "../server/facebook-reviews.ts";
import { llmsTxt } from "../server/llms.ts";
import { queryPublicProducts } from "../server/products.ts";

export const Route = createFileRoute("/llms.txt")({
	server: {
		handlers: {
			GET: async () => {
				const db = getDatabase();
				return new Response(
					llmsTxt(
						queryCategories(db),
						queryPublicProducts(db),
						await getFacebookReviews(),
					),
					{
						headers: {
							"Content-Type": "text/plain; charset=utf-8",
							"Cache-Control": "public, max-age=300",
						},
					},
				);
			},
		},
	},
});
