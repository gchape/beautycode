import { createFileRoute } from "@tanstack/react-router";
import { AdminPanel } from "../components/admin/admin-panel.tsx";
import { adminSearchSchema } from "../lib/admin/admin-search.ts";

export const Route = createFileRoute("/admin")({
	validateSearch: adminSearchSchema,
	head: () => ({
		meta: [
			{ title: "ადმინისტრირება | Beauty Code" },
			{ name: "robots", content: "noindex, nofollow" },
		],
	}),
	component: AdminPanel,
});
