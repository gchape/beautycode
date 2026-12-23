import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { site } from "../../data/site.ts";
import { useCategories } from "../catalog/category-context.tsx";
import { SocialIcon } from "../social-icon.tsx";

export function SiteFooter() {
	const categories = useCategories();
	return (
		<footer className="site-footer">
			<div className="site-container site-footer-grid">
				<div>
					<Link to="/" className="site-footer-logo">
						Beauty Code
					</Link>
					<p>
						შენი სილამაზე. შენი რიტუალი.
						<br />
						შენი კოდი.
					</p>
					<nav className="site-footer-social" aria-label="სოციალური ქსელები">
						{site.socials.map(({ name, href }) => (
							<a
								key={name}
								href={href}
								target="_blank"
								rel="noopener noreferrer"
								aria-label={`${name}, იხსნება ახალ ჩანართში`}
								title={name}
								className="pressable"
							>
								<SocialIcon name={name} />
							</a>
						))}
					</nav>
				</div>
				<FooterColumn title="კატალოგი">
					{categories.map(({ slug, name }) => (
						<Link key={slug} to="/categories/$slug" params={{ slug }}>
							{name}
						</Link>
					))}
				</FooterColumn>
				<FooterColumn title="ინფორმაცია">
					<Link to="/terms">წესები და პირობები</Link>
					<Link to="/returns">დაბრუნება</Link>
					<Link to="/delivery">მიწოდება</Link>
				</FooterColumn>
				<FooterColumn title="დაგვიკავშირდი">
					<a href={`tel:${site.phone.e164}`}>{site.phone.display}</a>
					<a href={`mailto:${site.email}`}>{site.email}</a>
					<p>
						{site.company.name}
						<br />
						{site.company.taxId}
						<br />
						{site.company.address}
					</p>
				</FooterColumn>
			</div>
			<div className="site-container site-footer-legal">
				<span>© {new Date().getFullYear()} Beauty Code</span>
				<span>შექმნილია შენი ყოველდღიურობისთვის</span>
			</div>
		</footer>
	);
}

function FooterColumn({
	title,
	children,
}: {
	title: string;
	children: ReactNode;
}) {
	return (
		<div className="site-footer-column">
			<h2>{title}</h2>
			{children}
		</div>
	);
}
