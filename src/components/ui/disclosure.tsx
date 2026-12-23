import { Plus } from "lucide-react";
import type { ReactNode } from "react";

/**
 * Native <details>: answers stay in the server HTML (crawlers, find-in-page)
 * and open without JavaScript. Items sharing a `name` close each other.
 */
export function Disclosure({
	title,
	name,
	children,
}: {
	title: string;
	name?: string;
	children: ReactNode;
}) {
	return (
		<details className="disclosure" name={name}>
			<summary>
				<span>{title}</span>
				<span className="disclosure-icon" aria-hidden="true">
					<Plus size={16} />
				</span>
			</summary>
			<div className="disclosure-body">{children}</div>
		</details>
	);
}
