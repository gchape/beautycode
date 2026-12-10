import type { ReactNode } from "react";

export function SectionHeading({
	id,
	eyebrow,
	title,
	action,
}: {
	id?: string;
	eyebrow?: string;
	title: string;
	action?: ReactNode;
}) {
	return (
		<div className="mb-6 flex flex-wrap items-end justify-between gap-3 sm:mb-9 sm:gap-5">
			<div className="min-w-0">
				{eyebrow ? (
					<span className="text-eyebrow mb-2 block">{eyebrow}</span>
				) : null}
				<h2 id={id} className="heading-section m-0 max-w-[32ch]">
					{title}
				</h2>
			</div>
			{action}
		</div>
	);
}
