import type { ReactNode } from "react";

export function SectionHeading({
	id,
	title,
	action,
}: {
	id?: string;
	title: string;
	action?: ReactNode;
}) {
	return (
		<div className="section-heading">
			<h2 id={id} className="heading-section m-0 max-w-[32ch]">
				{title}
			</h2>
			{action}
		</div>
	);
}
