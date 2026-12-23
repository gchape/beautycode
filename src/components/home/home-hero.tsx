import { Link } from "@tanstack/react-router";
import { ArrowRight, Banknote, RotateCcw, Truck } from "lucide-react";
import { useState } from "react";
import { coverImage, type PublicProduct } from "../../data/catalog.ts";
import { productImageProps } from "../../lib/product-images.ts";
import { productTone } from "../../lib/product-tone.ts";
import { productLinkMotion } from "../../lib/product-transition.ts";
import { ProductPrice } from "../catalog/product-price.tsx";
import { ChatButton } from "../contact/chat-button.tsx";
import { buttonClass } from "../ui/button.tsx";

/**
 * One product at a time on a full-width stage in that product's colour.
 * `products` arrive pre-filtered by the home loader (featured epilators).
 */
export function HomeHero({ products }: { products: PublicProduct[] }) {
	const showcase = products.filter((product) => coverImage(product));
	const [selected, setSelected] = useState(0);
	const active = showcase[selected] ?? showcase[0];
	return (
		<>
			<section
				className="hero"
				data-tone={active ? productTone(active) : undefined}
				aria-labelledby="hero-title"
			>
				<div className="site-container hero-layout">
					<h1 id="hero-title" className="hero-title">
						შენი მოვლა, <br />
						შენს რიტმში.
					</h1>
					{active ? (
						<div className="hero-stage">
							{showcase.map((product, index) => (
								<HeroProduct
									key={product.id}
									product={product}
									active={product === active}
									priority={index === 0}
								/>
							))}
						</div>
					) : null}
					{active ? (
						<div className="hero-picker">
							<HeroCaption product={active} />
							{showcase.length > 1 ? (
								<HeroPicker
									products={showcase}
									active={active}
									onSelect={setSelected}
								/>
							) : null}
						</div>
					) : null}
					<div className="hero-copy">
						<p>
							სახის, სხეულისა და თმის მოვლის მოწყობილობები. შეარჩიე ის, რაც შენს
							ყოველდღიურობას უფრო მარტივს გახდის.
						</p>
						<div className="hero-actions">
							<Link
								to="/products"
								search={{}}
								className={buttonClass({
									size: "lg",
									className: "action-link",
								})}
							>
								ყველა პროდუქტი
								<ArrowRight
									className="action-arrow"
									size={18}
									aria-hidden="true"
								/>
							</Link>
							<ChatButton variant="glass" size="lg">
								დაგეხმარებით არჩევანში
							</ChatButton>
						</div>
					</div>
				</div>
			</section>
			<HeroPerks />
		</>
	);
}

/** Stacked on the stage; only the active one is visible and reachable. */
function HeroProduct({
	product,
	active,
	priority,
}: {
	product: PublicProduct;
	active: boolean;
	priority: boolean;
}) {
	const [image] = product.images;
	return (
		<Link
			to="/products/$slug"
			params={{ slug: product.slug }}
			className="hero-product"
			data-active={active}
			inert={!active}
			tabIndex={-1}
			{...productLinkMotion(image.url)}
		>
			<div data-product-frame>
				<img
					{...productImageProps(
						image.url,
						"(max-width: 699px) 90vw, (max-width: 1440px) 52vw, 760px",
					)}
					alt={image.alt || product.name}
					width="760"
					height="760"
					fetchPriority={priority ? "high" : "low"}
					decoding="async"
				/>
			</div>
		</Link>
	);
}

function HeroCaption({ product }: { product: PublicProduct }) {
	return (
		<Link
			key={product.id}
			to="/products/$slug"
			params={{ slug: product.slug }}
			className="hero-caption action-link ui-fade-in"
		>
			<span className="hero-caption-name">
				{product.name}
				<ArrowRight className="action-arrow" size={16} aria-hidden="true" />
			</span>
			<ProductPrice product={product} className="m-0" />
		</Link>
	);
}

function HeroPicker({
	products,
	active,
	onSelect,
}: {
	products: PublicProduct[];
	active: PublicProduct;
	onSelect: (index: number) => void;
}) {
	return (
		<fieldset className="hero-swatches" aria-label="აირჩიე ეპილატორი">
			{products.map((product, index) => (
				<button
					key={product.id}
					type="button"
					className="hero-swatch pressable"
					data-tone={productTone(product)}
					aria-label={product.name}
					aria-pressed={product === active}
					onClick={() => onSelect(index)}
				>
					<img
						{...productImageProps(product.images[0].url, "80px", "thumbnail")}
						alt=""
						width="80"
						height="80"
						decoding="async"
					/>
				</button>
			))}
		</fieldset>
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
		<ul className="site-container hero-perks" aria-label="ჩვენი მომსახურება">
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
