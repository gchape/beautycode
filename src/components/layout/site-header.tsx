import { Link } from "@tanstack/react-router";
import { useCategories } from "../catalog/category-context.tsx";
import { ChatButton } from "../contact/chat-button.tsx";
import { MobileMenu } from "./mobile-menu.tsx";

export function SiteHeader() {
	const categories = useCategories();
	return (
		<header className="site-header">
			<div className="site-container site-header-row">
				<Link to="/" className="site-logo" aria-label="Beauty Code, მთავარი">
					<img
						src="/logo-136.webp"
						srcSet="/logo-68.webp 68w, /logo-136.webp 136w"
						sizes="2.75rem"
						alt=""
						width="44"
						height="44"
					/>
					Beauty Code
				</Link>
				<nav className="site-navigation" aria-label="მთავარი ნავიგაცია">
					<Link
						to="/products"
						activeOptions={{ exact: true, includeSearch: false }}
						search={{}}
					>
						ყველა პროდუქტი
					</Link>
					{categories.map(({ slug, name }) => (
						<Link key={slug} to="/categories/$slug" params={{ slug }}>
							{name}
						</Link>
					))}
				</nav>
				<div className="flex shrink-0 items-center gap-2">
					<ChatButton
						variant="outline"
						size="compact"
						className="max-[560px]:hidden"
					>
						მოგვწერე
					</ChatButton>
					<MobileMenu />
				</div>
			</div>
		</header>
	);
}
