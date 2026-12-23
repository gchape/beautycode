import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen.ts";

/** How long loader data (visited or preloaded) is served without a refetch. */
const freshForMs = 30_000;

export function getRouter() {
	return createRouter({
		routeTree,
		scrollRestoration: true,
		defaultPreload: "intent",
		defaultStaleTime: freshForMs,
		defaultPreloadStaleTime: freshForMs,
		// Selectors returning equal-by-value objects keep their identity, so
		// components subscribed to a slice re-render only when it changes.
		defaultStructuralSharing: true,
		defaultViewTransition: {
			types: ({ pathChanged }) =>
				pathChanged &&
				!window.matchMedia("(prefers-reduced-motion: reduce)").matches
					? ["storefront"]
					: false,
		},
	});
}

declare module "@tanstack/react-router" {
	interface Register {
		router: ReturnType<typeof getRouter>;
	}
}
