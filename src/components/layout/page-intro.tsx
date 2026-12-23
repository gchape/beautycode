/** Shared page heading block: title, optional lede and meta line. */
export function PageIntro({
	title,
	description,
	meta,
}: {
	title: string;
	description?: string;
	meta?: string;
}) {
	return (
		<header className="page-intro">
			<h1 className="heading-title m-0">{title}</h1>
			{description ? (
				<p className="text-reading mt-3 mb-0">{description}</p>
			) : null}
			{meta ? (
				<p className="mt-4 mb-0 text-caption text-muted-foreground">{meta}</p>
			) : null}
		</header>
	);
}
