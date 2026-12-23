import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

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
		<nav className="breadcrumb" aria-label="გვერდის მდებარეობა">
			<ol>
				<Crumb>
					<Link to="/">მთავარი</Link>
				</Crumb>
				{children}
				<li aria-current="page">{title}</li>
			</ol>
		</nav>
	);
}

/** One linked step in the trail; CSS draws the separator after it. */
export function Crumb({ children }: { children: ReactNode }) {
	return <li>{children}</li>;
}
