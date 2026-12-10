import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import {
	BreadcrumbItem,
	BreadcrumbLink,
	BreadcrumbList,
	BreadcrumbPage,
	Breadcrumb as BreadcrumbRoot,
	BreadcrumbSeparator,
} from "./ui/breadcrumb.tsx";

/**
 * Page trail: Home → …children → current page.
 * Intermediate steps are composed as `<Crumb>` children, so callers keep
 * fully typed router links instead of passing route strings through props.
 */
export function Breadcrumb({
	title,
	children,
}: {
	title: string;
	children?: ReactNode;
}) {
	return (
		<BreadcrumbRoot
			aria-label="გვერდის მდებარეობა"
			className="mb-8 text-sm text-muted-foreground max-[560px]:mb-6"
		>
			<BreadcrumbList className="gap-x-2.5 gap-y-1 text-inherit sm:gap-x-2.5">
				<Crumb>
					<Link to="/">მთავარი</Link>
				</Crumb>
				{children}
				<BreadcrumbItem className="min-w-0">
					<BreadcrumbPage className="line-clamp-1 text-foreground">
						{title}
					</BreadcrumbPage>
				</BreadcrumbItem>
			</BreadcrumbList>
		</BreadcrumbRoot>
	);
}

/** One linked step in the trail, followed by its separator. */
export function Crumb({ children }: { children: ReactNode }) {
	return (
		<>
			<BreadcrumbItem>
				<BreadcrumbLink asChild className="hover:text-brand">
					{children}
				</BreadcrumbLink>
			</BreadcrumbItem>
			<BreadcrumbSeparator className="text-border-strong">
				/
			</BreadcrumbSeparator>
		</>
	);
}
