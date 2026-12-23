import { Link } from "@tanstack/react-router";
import { ArrowRight, RotateCw } from "lucide-react";
import { useCategories } from "./catalog/category-context.tsx";
import { categoryIcons } from "./category-icons.ts";
import { Button, buttonClass } from "./ui/button.tsx";

/** 404: explains what happened and offers the ways back into the shop. */
export function NotFoundPage() {
	const categories = useCategories();
	return (
		<section
			className="site-container status-page"
			aria-labelledby="status-title"
		>
			<p className="status-code" aria-hidden="true">
				404
			</p>
			<h1 id="status-title" className="status-title">
				გვერდი ვერ მოიძებნა
			</h1>
			<p className="status-text">
				ბმული შეიძლება შეცდომით იყოს აკრეფილი, ან პროდუქტი აღარ იყიდება. მოძებნე
				სასურველი კატალოგში.
			</p>
			<div className="status-actions">
				<Link
					to="/products"
					className={buttonClass({ size: "lg", className: "action-link" })}
				>
					კატალოგის ნახვა
					<ArrowRight className="action-arrow" size={18} aria-hidden="true" />
				</Link>
				<Link
					to="/"
					className={buttonClass({ size: "lg", variant: "outline" })}
				>
					მთავარი გვერდი
				</Link>
			</div>
			{categories.length ? (
				<nav className="status-links" aria-label="კატეგორიები">
					{categories.map((category) => {
						const Icon = categoryIcons[category.icon];
						return (
							<Link
								key={category.slug}
								to="/categories/$slug"
								params={{ slug: category.slug }}
								className="status-link pressable"
							>
								<Icon size={18} strokeWidth={1.5} aria-hidden="true" />
								{category.name}
							</Link>
						);
					})}
				</nav>
			) : null}
		</section>
	);
}

/** Unexpected error: retry first, with a way home if it keeps failing. */
export function ErrorPage({ reset }: { reset: () => void }) {
	return (
		<section
			className="site-container status-page"
			aria-labelledby="status-title"
		>
			<span className="status-icon" aria-hidden="true">
				<RotateCw size={26} strokeWidth={1.5} />
			</span>
			<h1 id="status-title" className="status-title">
				გვერდი ვერ ჩაიტვირთა
			</h1>
			<p className="status-text">
				რაღაც შეფერხდა. სცადე ხელახლა — თუ პრობლემა განმეორდა, დაგვიკავშირდი.
			</p>
			<div className="status-actions">
				<Button size="lg" onClick={reset}>
					ხელახლა ცდა
				</Button>
				<Link
					to="/"
					className={buttonClass({ size: "lg", variant: "outline" })}
				>
					მთავარი გვერდი
				</Link>
			</div>
		</section>
	);
}
