import { Link } from "@tanstack/react-router";
import { site } from "../../data/site.ts";
import { useCategories } from "../catalog/category-context.tsx";
import { SocialIcon } from "../social-icon.tsx";

const footerLink =
	"flex min-h-11 items-center py-2 text-sm wrap-anywhere text-muted-foreground hover:text-brand";

export function SiteFooter() {
	const categories = useCategories();
	return (
		<footer className="border-t border-border bg-surface-sunken pt-12">
			<div className="site-container grid grid-cols-[1.2fr_0.9fr_0.9fr_1.3fr] gap-8 [&_h2]:mb-4 [&_h2]:text-sm [&_h2]:font-bold [&_h2]:text-foreground [&_p]:mt-4 [&_p]:text-sm [&_p]:leading-relaxed [&_p]:text-muted-foreground max-[1100px]:grid-cols-2 max-[560px]:gap-x-4 max-[560px]:gap-y-8 max-[560px]:[&>div:first-child]:col-span-full max-[560px]:[&>div:last-child]:col-span-full">
				<div>
					<Link to="/" className="text-subheading font-bold tracking-[0.13em]">
						BEAUTY CODE
					</Link>
					<p>
						შენი სილამაზე. შენი რიტუალი.
						<br />
						შენი კოდი.
					</p>
					<nav
						className="mt-5 flex flex-wrap gap-2.5 [&_a]:inline-flex [&_a]:size-11 [&_a]:items-center [&_a]:justify-center [&_a]:rounded-full [&_a]:border [&_a]:border-border [&_a:hover]:border-brand-muted [&_a:hover]:bg-background"
						aria-label="სოციალური ქსელები"
					>
						{site.socials.map(({ name, href }) => (
							<a
								key={name}
								href={href}
								target="_blank"
								rel="noopener noreferrer"
								aria-label={`${name}, იხსნება ახალ ჩანართში`}
								title={name}
							>
								<SocialIcon name={name} />
							</a>
						))}
					</nav>
				</div>
				<div>
					<h2>კატალოგი</h2>
					{categories.map((c) => (
						<Link
							className={footerLink}
							key={c.slug}
							to="/categories/$slug"
							params={{ slug: c.slug }}
						>
							{c.name}
						</Link>
					))}
				</div>
				<div>
					<h2>ინფორმაცია</h2>
					<Link className={footerLink} to="/terms">
						წესები და პირობები
					</Link>
					<Link className={footerLink} to="/returns">
						დაბრუნება
					</Link>
					<Link className={footerLink} to="/delivery">
						მიწოდება
					</Link>
				</div>
				<div>
					<h2>დაგვიკავშირდი</h2>
					<a className={footerLink} href={`tel:${site.phone.e164}`}>
						{site.phone.display}
					</a>
					<a className={footerLink} href={`mailto:${site.email}`}>
						{site.email}
					</a>
					<p>
						{site.company.name}
						<br />
						{site.company.taxId}
						<br />
						{site.company.address}
					</p>
				</div>
			</div>
			<div className="site-container mt-8 flex flex-wrap justify-between border-t border-border py-6 text-sm text-muted-foreground max-[560px]:gap-4 max-[560px]:pr-10 max-[560px]:text-caption max-[560px]:leading-[1.8]">
				© {new Date().getFullYear()} Beauty Code{" "}
				<span>შექმნილია შენი ყოველდღიურობისთვის</span>
			</div>
		</footer>
	);
}
