/** Shared page heading block: eyebrow, serif title, optional lede and meta. */
export function PageIntro({
	eyebrow,
	title,
	description,
	meta,
}: {
	eyebrow?: string;
	title: string;
	description?: string;
	meta?: string;
}) {
	return (
		<header className="page-intro">
			{eyebrow ? <span className="text-eyebrow block">{eyebrow}</span> : null}
			<h1 className="heading-title mt-2 mb-0">{title}</h1>
			{description ? (
				<p className="text-reading mt-3 mb-0">{description}</p>
			) : null}
			{meta ? (
				<span className="mt-5 block text-caption text-muted-foreground">
					{meta}
				</span>
			) : null}
		</header>
	);
}
