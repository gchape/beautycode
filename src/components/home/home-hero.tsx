import { Link } from "@tanstack/react-router";
import { ArrowRight, Banknote, RotateCcw, Sparkles, Truck } from "lucide-react";
import { coverImage, type PublicProduct } from "../../data/catalog.ts";
import { productImageProps } from "../../lib/product-images.ts";
import { productLinkMotion } from "../../lib/product-transition.ts";
import { DiscountNote, ProductPrice } from "../catalog/product-price.tsx";
import { ChatButton } from "../contact/chat-button.tsx";
import { buttonClass } from "../ui/button.tsx";

/** `products` arrive pre-filtered by the home loader (featured epilators). */
export function HomeHero({ products }: { products: PublicProduct[] }) {
	const showcase = products.filter((product) => coverImage(product));
	return (
		<section className="home-hero" aria-labelledby="hero-title">
			<div className="site-container home-hero-inner">
				<div className="hero-copy home-entrance">
					<span className="hero-eyebrow">
						<Sparkles size={14} aria-hidden="true" />
						სილამაზე იწყება შენით
					</span>
					<h1
						id="hero-title"
						className="heading-display mt-5 mb-5 max-w-[14ch]"
					>
						შენი მოვლა, <span className="text-brand">შენს რიტმში.</span>
					</h1>
					<p className="text-reading mb-8 max-w-[42ch]">
						სახის, სხეულისა და თმის მოვლის მოწყობილობები. შეარჩიე ის, რაც შენს
						ყოველდღიურობას უფრო მარტივს გახდის.
					</p>
					<div className="flex flex-col gap-3 sm:flex-row sm:items-center">
						<Link
							to="/products"
							search={{}}
							className={buttonClass({ size: "lg", className: "action-link" })}
						>
							ყველა პროდუქტი
							<ArrowRight
								className="action-arrow"
								size={18}
								aria-hidden="true"
							/>
						</Link>
						<ChatButton variant="outline" size="lg">
							დაგეხმარებით არჩევანში
						</ChatButton>
					</div>
					<HeroPerks />
				</div>
				{showcase.length > 0 ? <HeroShowcase products={showcase} /> : null}
			</div>
		</section>
	);
}

// Static: hoisted so it is created once, not on every render.
const perks = [
	{
		icon: Truck,
		title: "უფასო მიწოდება",
		detail: "მთელ საქართველოში",
		to: "/delivery",
	},
	{
		icon: Banknote,
		title: "გადახდა",
		detail: "გადარიცხვა ან ნაღდი",
		to: "/delivery",
	},
	{
		icon: RotateCcw,
		title: "დაბრუნება",
		detail: "გაეცანი პირობებს",
		to: "/returns",
	},
] as const;

function HeroPerks() {
	return (
		<ul className="hero-perks" aria-label="ჩვენი მომსახურება">
			{perks.map(({ icon: Icon, title, detail, to }) => (
				<li key={title}>
					<Link to={to} className="hero-perk">
						<Icon size={20} strokeWidth={1.75} aria-hidden="true" />
						<span>
							<strong>{title}</strong>
							<small>{detail}</small>
						</span>
					</Link>
				</li>
			))}
		</ul>
	);
}

/** Both lead products at equal size, staggered, each fully visible. */
function HeroShowcase({ products }: { products: PublicProduct[] }) {
	return (
		<ul className="hero-showcase" aria-label="რჩეული ეპილატორები">
			{products.map((product, index) => (
				<li key={product.id} className="hero-showcase-item">
					<HeroProduct product={product} priority={index === 0} />
				</li>
			))}
		</ul>
	);
}

function HeroProduct({
	product,
	priority,
}: {
	product: PublicProduct;
	priority: boolean;
}) {
	const [image] = product.images;
	return (
		<Link
			to="/products/$slug"
			params={{ slug: product.slug }}
			className="action-link product-image-link hero-product"
			{...productLinkMotion(image.url)}
		>
			<div className="hero-arch" data-product-frame>
				<img
					className="product-image"
					{...productImageProps(image.url, "(max-width: 640px) 44vw, 260px")}
					alt={image.alt || product.name}
					width="260"
					height="260"
					loading={priority ? "eager" : "lazy"}
					fetchPriority={priority ? "high" : undefined}
					decoding="async"
				/>
			</div>
			<div className="mt-3.5">
				<DiscountNote product={product} className="mb-0.5" />
				<span className="block text-sm font-semibold leading-snug sm:text-body">
					{product.name}
				</span>
				<div className="mt-1 flex items-center justify-between gap-2">
					<ProductPrice product={product} className="m-0 text-subheading" />
					<ArrowRight
						className="action-arrow shrink-0 text-brand max-sm:hidden"
						size={17}
						aria-hidden="true"
					/>
				</div>
			</div>
		</Link>
	);
}
