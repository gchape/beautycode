import { createFileRoute } from "@tanstack/react-router";

const headers = { "Cache-Control": "no-store" };

export const Route = createFileRoute("/healthz")({
	server: {
		handlers: {
			GET: async () => {
				try {
					const { getDatabase } = await import("../server/database.ts");
					getDatabase().prepare("SELECT id FROM products LIMIT 1").get();
					return Response.json({ status: "ok" }, { headers });
				} catch {
					return Response.json(
						{ status: "unavailable" },
						{ status: 503, headers },
					);
				}
			},
		},
	},
});
