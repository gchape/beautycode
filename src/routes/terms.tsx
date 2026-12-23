import { createFileRoute } from "@tanstack/react-router";
import { PolicyPage } from "../components/policy.tsx";
import terms from "../data/policies/terms.json";
import { seoHead } from "../lib/seo.ts";

export const Route = createFileRoute("/terms")({
	head: () =>
		seoHead({
			title: "წესები და პირობები",
			description: "Beauty Code-ის მომსახურების წესები და პირობები.",
			path: "/terms",
		}),
	component: () => <PolicyPage policy={terms} />,
});
