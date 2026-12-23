import { createRootRoute, HeadContent, Scripts } from "@tanstack/react-router";
import sansGeorgian from "../assets/fonts/google-sans-georgian.woff2?url";
import sansLatin from "../assets/fonts/google-sans-latin.woff2?url";
import serifGeorgian from "../assets/fonts/noto-serif-georgian.woff2?url";
import { CategoryProvider } from "../components/catalog/category-context.tsx";
import { ErrorPage, NotFoundPage } from "../components/status-page.tsx";
import { Storefront } from "../components/storefront.tsx";
import { getCategories } from "../server/catalog.ts";
import appCss from "../styles.css?url";

/** All three appear above the fold on every page. */
const fontPreloads = [sansGeorgian, sansLatin, serifGeorgian].map((href) => ({
	rel: "preload",
	as: "font",
	type: "font/woff2",
	href,
	crossOrigin: "anonymous" as const,
}));

export const Route = createRootRoute({
	loader: ({ abortController: { signal } }) => getCategories({ signal }),
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{ name: "viewport", content: "width=device-width, initial-scale=1" },
			{ name: "theme-color", content: "#fffcfa" },
			{ title: "Beauty Code | სილამაზე შენებურად" },
			{
				name: "description",
				content:
					"ეპილატორები, სახის, თმისა და პირის ღრუს მოვლის მოწყობილობები. Beauty Code. უფასო მიწოდება მთელ საქართველოში.",
			},
		],
		links: [
			...fontPreloads,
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
});

function RootDocument({ children }: { children: React.ReactNode }) {
	const categories = Route.useLoaderData() ?? [];
	return (
		<html lang="ka">
			<head>
				<HeadContent />
				<script
					src="https://analytics.ahrefs.com/analytics.js"
					data-key="oNtEiR9nW9i/cN0SoaR8gA"
					async
				/>
			</head>
			<body>
				<a href="#main" className="skip-link">
					მთავარ შინაარსზე გადასვლა
				</a>
				<CategoryProvider categories={categories}>
					<Storefront>{children}</Storefront>
				</CategoryProvider>
				<Scripts />
			</body>
		</html>
	);
}
