import { Link } from "@tanstack/react-router";
import { ArrowRight, Check, Sparkles } from "lucide-react";
import { memo, useId, useMemo, useState } from "react";
import { coverImage, type PublicProduct } from "../../data/catalog.ts";
import {
	type Advantage,
	compareEpilators,
} from "../../lib/epilator-comparison.ts";
import { productImageProps } from "../../lib/product-images.ts";
import { productLinkMotion } from "../../lib/product-transition.ts";
import { DiscountNote, ProductPrice } from "../catalog/product-price.tsx";
import { ChatButton } from "../contact/chat-button.tsx";
import { Button } from "../ui/button.tsx";
import { SectionHeading } from "./section-heading.tsx";

const noStrengths: readonly Advantage[] = [];
const choosePriority =
	"აირჩიე, რა გაინტერესებს, ან მოგვწერე და ერთად შევარჩევთ.";
const chooserImageSizes = "auto, (max-width: 639px) 7.5rem, 12rem";

/**
 * The shopper picks what matters most. The recommendation and its reason
 * come from the product data.
 */
export function EpilatorComparison({
	products,
}: {
	products: PublicProduct[];
}) {
	const { advantages, shared, strengthsByWinner } = useMemo(() => {
		const comparison = compareEpilators(products);
		return {
			...comparison,
			strengthsByWinner: Map.groupBy(
				comparison.advantages,
				({ winner }) => winner,
			),
		};
	}, [products]);
	const [priority, setPriority] = useState("");
	if (products.length < 2) return null;
	const picked = advantages.find(({ key }) => key === priority);

	return (
		<section
			id="epilator-comparison"
			className="site-container home-section scroll-mt-6"
			aria-labelledby="comparison-title"
		>
			<SectionHeading
				id="comparison-title"
				eyebrow="შედარება"
				title="რომელი ეპილატორი შეგეფერება?"
			/>
			<div className="chooser">
				<PriorityPicker
					advantages={advantages}
					value={picked?.key ?? ""}
					onChange={setPriority}
				/>
				<Recommendation
					products={products}
					advantages={advantages}
					active={picked}
				/>
				<ul className="chooser-cards">
					{products.map((product, index) => (
						<li key={product.id} className="flex min-w-0">
							<ChooserCard
								product={product}
								strengths={strengthsByWinner.get(index) ?? noStrengths}
								highlight={picked?.winner === index ? picked.key : undefined}
							/>
						</li>
					))}
				</ul>
				{shared.length > 0 ? (
					<div className="chooser-shared">
						<span className="text-caption font-semibold text-muted-foreground">
							{products.length === 2 ? "ორივეს აქვს" : "ყველას აქვს"}
						</span>
						<ul className="m-0 flex list-none flex-wrap gap-2 p-0">
							{shared.map((feature) => (
								<li key={feature} className="chooser-shared-item">
									<Check size={14} aria-hidden="true" />
									{feature}
								</li>
							))}
						</ul>
					</div>
				) : null}
			</div>
		</section>
	);
}

/** Native radios styled as chips: arrow keys and labels work for free. */
function PriorityPicker({
	advantages,
	value,
	onChange,
}: {
	advantages: Advantage[];
	value: string;
	onChange: (value: string) => void;
}) {
	const name = useId();
	const options = [
		{ key: "", priority: "ჯერ არ ვიცი" },
		...advantages.map(({ key, priority }) => ({ key, priority })),
	];
	return (
		<fieldset className="m-0 min-w-0 border-0 p-0">
			<legend className="mb-3 p-0 text-body font-semibold">
				რა არის შენთვის მთავარი?
			</legend>
			<div className="flex flex-wrap gap-2">
				{options.map((option) => (
					<label key={option.key} className="choice-chip">
						<input
							type="radio"
							name={name}
							value={option.key}
							checked={value === option.key}
							onChange={() => onChange(option.key)}
							className="sr-only"
						/>
						{option.priority}
					</label>
				))}
			</div>
		</fieldset>
	);
}

/**
 * The answer line. Every possible answer sits in the same grid cell, so the
 * box stays as tall as the longest answer. A live region announces the
 * current recommendation.
 */
function Recommendation({
	products,
	advantages,
	active,
}: {
	products: PublicProduct[];
	advantages: Advantage[];
	active?: Advantage;
}) {
	return (
		<div className="chooser-answer">
			<div className="chooser-answer-stack" aria-hidden="true">
				<p data-active={!active} className="text-muted-foreground">
					{choosePriority}
				</p>
				{advantages.map((advantage) => (
					<p key={advantage.key} data-active={advantage === active}>
						<Sparkles
							size={16}
							className="mr-2 inline-block align-[-2px] text-brand"
							aria-hidden="true"
						/>
						ჩვენი რჩევა: <strong>{products[advantage.winner].name}</strong>
						<span className="text-muted-foreground"> — {advantage.reason}</span>
					</p>
				))}
			</div>
			<p className="sr-only" role="status" aria-atomic="true">
				{active
					? `ჩვენი რჩევა: ${products[active.winner].name} — ${active.reason}`
					: choosePriority}
			</p>
			<ChatButton variant="outline" size="compact" className="px-4">
				მოგვწერე
			</ChatButton>
		</div>
	);
}

const ChooserCard = memo(function ChooserCard({
	product,
	strengths,
	highlight,
}: {
	product: PublicProduct;
	strengths: readonly Advantage[];
	highlight?: string;
}) {
	const image = coverImage(product);
	const imageProps = useMemo(
		() => (image ? productImageProps(image, chooserImageSizes) : null),
		[image],
	);
	const motion = productLinkMotion(image);
	const detailLabel = `დეტალები — ${product.name}`;
	return (
		<article
			className="chooser-card"
			data-product
			data-picked={highlight !== undefined}
		>
			<span className="chooser-badge" aria-hidden="true">
				<Check size={14} strokeWidth={2.5} />
				შენი არჩევანი
			</span>
			<Link
				to="/products/$slug"
				params={{ slug: product.slug }}
				className="block self-start rounded-2xl"
				tabIndex={-1}
				aria-label={detailLabel}
				{...motion}
			>
				<div
					className="grid aspect-square place-items-center overflow-hidden rounded-2xl surface-image"
					data-product-frame
				>
					{imageProps ? (
						<img
							{...imageProps}
							alt=""
							width="192"
							height="192"
							loading="lazy"
							decoding="async"
							className="size-full object-contain p-2 mix-blend-multiply sm:p-3"
						/>
					) : null}
				</div>
			</Link>
			<div className="flex min-w-0 flex-1 flex-col">
				<DiscountNote product={product} className="mb-0.5" />
				<h3 className="m-0 text-body font-semibold leading-snug">
					{product.name}
				</h3>
				<ProductPrice
					product={product}
					className="mt-1 mb-0 text-body sm:text-subheading"
				/>
				{strengths.length > 0 ? (
					<>
						<span className="mt-4 mb-1.5 text-caption font-semibold text-muted-foreground">
							რით გამოირჩევა
						</span>
						<ul className="m-0 grid list-none gap-0.5 p-0 text-sm">
							{strengths.map((strength) => (
								<li
									key={strength.key}
									className="chooser-strength"
									data-active={highlight === strength.key}
								>
									<Check
										size={16}
										className="mt-0.5 shrink-0 text-brand"
										aria-hidden="true"
									/>
									{strength.reason}
								</li>
							))}
						</ul>
					</>
				) : null}
				{/* mt-auto lines the buttons up across cards of different length. */}
				<div className="mt-auto pt-5">
					<Button
						asChild
						variant="outline"
						size="compact"
						className="chooser-cta w-full"
					>
						<Link
							to="/products/$slug"
							params={{ slug: product.slug }}
							className="action-link"
							aria-label={detailLabel}
							{...motion}
						>
							დეტალები
							<ArrowRight
								className="action-arrow"
								size={15}
								aria-hidden="true"
							/>
						</Link>
					</Button>
				</div>
			</div>
		</article>
	);
});
