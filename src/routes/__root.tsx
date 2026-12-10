import type { QueryClient } from "@tanstack/react-query";
import {
	createRootRouteWithContext,
	HeadContent,
	Scripts,
	useRouterState,
} from "@tanstack/react-router";
import { CategoryProvider } from "../components/catalog/category-context.tsx";
import { ErrorPage, NotFoundPage } from "../components/status-page.tsx";
import { Storefront } from "../components/storefront.tsx";
import { categoriesQuery } from "../lib/catalog-queries.ts";
import appCss from "../styles.css?url";

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()(
	{
		loader: ({ context }) => context.queryClient.fetchQuery(categoriesQuery),
		head: () => ({
			meta: [
				{ charSet: "utf-8" },
				{ name: "viewport", content: "width=device-width, initial-scale=1" },
				{ title: "Beauty Code | სილამაზე შენებურად" },
				{
					name: "description",
					content:
						"ეპილატორები, სახის, თმისა და პირის ღრუს მოვლის მოწყობილობები. Beauty Code. უფასო მიწოდება მთელ საქართველოში.",
				},
			],
			links: [
				{ rel: "stylesheet", href: appCss },
				{ rel: "icon", href: "/favicon.ico", sizes: "16x16 32x32 48x48" },
				{
					rel: "icon",
					type: "image/png",
					href: "/favicon.png",
					sizes: "256x256",
				},
				{
					rel: "apple-touch-icon",
					href: "/apple-touch-icon.png",
					sizes: "180x180",
				},
			],
		}),
		shellComponent: RootDocument,

		notFoundComponent: NotFoundPage,
		errorComponent: ErrorPage,
	},
);

function RootDocument({ children }: { children: React.ReactNode }) {
	const categories = Route.useLoaderData() ?? [];
	// The admin is a back office: no shop header, footer, chat or analytics.
	const admin = useRouterState({
		select: (state) => /^\/admin(\/|$)/.test(state.location.pathname),
	});
	return (
		<html lang="ka">
			<head>
				<HeadContent />
				{admin ? null : (
					<script
						src="https://analytics.ahrefs.com/analytics.js"
						data-key="oNtEiR9nW9i/cN0SoaR8gA"
						async
					/>
				)}
			</head>
			<body>
				<a
					href="#main"
					className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-4 focus:z-70 focus:rounded-lg focus:bg-background focus:px-4 focus:py-3 focus:text-sm focus:shadow-lg"
				>
					მთავარ შინაარსზე გადასვლა
				</a>
				{admin ? (
					children
				) : (
					<CategoryProvider categories={categories}>
						<Storefront>{children}</Storefront>
					</CategoryProvider>
				)}
				<Scripts />
			</body>
		</html>
	);
}
