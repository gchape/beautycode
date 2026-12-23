import { Breadcrumb } from "./breadcrumb.tsx";
import { PageIntro } from "./layout/page-intro.tsx";

export interface Policy {
	title: string;
	paragraphs: { text: string; heading: boolean }[];
}

export function PolicyPage({ policy }: { policy: Policy }) {
	return (
		<article className="site-container page-section max-w-215">
			<Breadcrumb title={policy.title} />
			<PageIntro title={policy.title} />
			<div className="reading-content">
				{policy.paragraphs.map(({ text, heading }) =>
					heading ? <h2 key={text}>{text}</h2> : <p key={text}>{text}</p>,
				)}
			</div>
		</article>
	);
}
