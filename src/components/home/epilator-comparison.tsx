import { Link } from "@tanstack/react-router";
import { ArrowRight, Check } from "lucide-react";
import {
	addTransitionType,
	memo,
	startTransition,
	useId,
	useMemo,
	useState,
	ViewTransition,
} from "react";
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

const chooserImageSizes = "auto, (max-width: 639px) 5rem, 6.5rem";
const cardTransition = { "epilator-choice": "epilator-card", default: "none" };
export function EpilatorComparison({
	products,
}: {
	products: PublicProduct[];
}) {
	const comparison = useMemo(() => compareEpilators(products), [products]);
	if (products.length < 2) return null;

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
				action={
					<ChatButton variant="outline" size="compact" className="px-4">
						მოგვწერე
					</ChatButton>
				}
			/>
			<PriorityComparison
				products={products}
				advantages={comparison.advantages}
			/>
			{comparison.shared.length > 0 ? (
				<div className="chooser-shared mt-5">
					<span className="text-caption font-semibold text-muted-foreground">
						{products.length === 2 ? "ორივეს აქვს" : "ყველას აქვს"}
					</span>
					<ul className="m-0 flex list-none flex-wrap gap-2 p-0">
						{comparison.shared.map((feature) => (
							<li key={feature} className="chooser-shared-item">
								<Check size={14} aria-hidden="true" />
								{feature}
							</li>
						))}
					</ul>
				</div>
			) : null}
		</section>
	);
}

const unsure = { key: "", priority: "ჯერ არ ვიცი" };

function PriorityComparison({
	products,
	advantages,
}: {
	products: PublicProduct[];
	advantages: Advantage[];
}) {
	const name = useId();
	const [priority, setPriority] = useState("");
	const cards = useMemo(() => {
		const strengths = Map.groupBy(advantages, ({ winner }) => winner);
		return products.map((product, index) => ({
			product,
			index,
			strengths: strengths.get(index) ?? [],
		}));
	}, [products, advantages]);
	const picked = advantages.find(({ key }) => key === priority);
	const winner = picked?.winner ?? 0;
	const orderedCards =
		winner > 0
			? [cards[winner], ...cards.filter(({ index }) => index !== winner)]
			: cards;

	function selectPriority(key: string) {
		if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
			setPriority(key);
			return;
		}
		startTransition(() => {
			addTransitionType("epilator-choice");
			setPriority(key);
		});
	}

	return (
		<div className="chooser">
			{advantages.length > 0 ? (
				<div className="chooser-controls">
					<fieldset className="m-0 min-w-0 border-0 p-0">
						<legend className="mb-3 p-0 text-body font-semibold">
							რა არის შენთვის მთავარი?
						</legend>
						<div className="flex flex-wrap gap-2">
							{[unsure, ...advantages].map(({ key, priority: label }) => (
								<label key={key} className="choice-chip">
									<input
										type="radio"
										name={name}
										value={key}
										defaultChecked={!key}
										onChange={() => selectPriority(key)}
										className="sr-only"
									/>
									{label}
								</label>
							))}
						</div>
					</fieldset>
				</div>
			) : null}
			<p className="sr-only" role="status" aria-atomic="true">
				{picked
					? `ჩვენი რჩევა: ${products[winner].name} — ${picked.reason}`
					: ""}
			</p>
			<ul className="chooser-cards">
				{orderedCards.map(({ product, index, strengths }) => (
					<ViewTransition
						key={product.id}
						default="none"
						update={cardTransition}
					>
						<li className="flex min-w-0">
							<ChooserCard
								product={product}
								strengths={strengths}
								highlight={picked?.winner === index ? picked.key : undefined}
							/>
						</li>
					</ViewTransition>
				))}
			</ul>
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
			{highlight !== undefined ? (
				<span className="chooser-recommended">ჩვენი რჩევა</span>
			) : null}
			<div className="chooser-card-heading">
				<Link
					to="/products/$slug"
					params={{ slug: product.slug }}
					className="block self-start rounded-2xl"
					tabIndex={-1}
					aria-label={detailLabel}
					{...motion}
				>
					<div className="chooser-card-image" data-product-frame>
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
				<div className="min-w-0">
					<DiscountNote product={product} className="mb-0.5" />
					<h3 className="m-0 text-body leading-snug">{product.name}</h3>
					<ProductPrice
						product={product}
						className="mt-1 mb-0 text-body sm:text-subheading"
					/>
				</div>
			</div>
			<div className="chooser-card-body">
				{strengths.length > 0 ? (
					<>
						<span className="mb-2 block text-caption font-semibold text-muted-foreground">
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

				<div className="mt-auto pt-4">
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
