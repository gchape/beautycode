import { Link } from "@tanstack/react-router";
import { ArrowRight, Check } from "lucide-react";
import {
	type CSSProperties,
	type ReactNode,
	useId,
	useMemo,
	useState,
} from "react";
import { coverImage, type PublicProduct } from "../../data/catalog.ts";
import {
	type ComparisonRow,
	compareEpilators,
} from "../../lib/epilator-comparison.ts";
import { productImageProps } from "../../lib/product-images.ts";
import { productTone } from "../../lib/product-tone.ts";
import { productLinkMotion } from "../../lib/product-transition.ts";
import { ProductPrice } from "../catalog/product-price.tsx";
import { ChatButton } from "../contact/chat-button.tsx";
import { buttonClass } from "../ui/button.tsx";

const imageSizes = "auto, (width < 640px) 42vw, 300px";
const buttonByVerdict = { picked: "default", passed: "secondary" } as const;
const undecided = { key: "", priority: "ჯერ არ ვიცი" };

/**
 * The same specs side by side. Naming a priority marks the row that answers it
 * and leaves only the better product in colour.
 */
export function EpilatorComparison({
	products,
}: {
	products: PublicProduct[];
}) {
	const { advantages, rows, shared } = useMemo(
		() => compareEpilators(products),
		[products],
	);
	const [priority, setPriority] = useState(undecided.key);
	if (products.length < 2) return null;

	const picked = advantages.find(({ key }) => key === priority);
	const cheapest = advantages.find(({ key }) => key === "price")?.winner;

	return (
		<section
			id="epilator-comparison"
			className="site-container section-block chooser"
			aria-labelledby="comparison-title"
		>
			<div className="chooser-intro">
				<h2 id="comparison-title" className="heading-section m-0">
					რომელი ეპილატორი შეგეფერება?
				</h2>
				{advantages.length > 0 ? (
					<>
						<PriorityPicker
							options={[undecided, ...advantages]}
							onSelect={setPriority}
						/>
						<p className="chooser-answer" role="status" aria-atomic="true">
							{picked ? (
								<>
									შენთვის უკეთესია{" "}
									<strong>{products[picked.winner].name}</strong>:{" "}
									{picked.reason}.
								</>
							) : (
								"აირჩიე, რა არის მთავარი, და გაჩვენებთ, რომელი მოგერგება."
							)}
						</p>
					</>
				) : null}
			</div>
			<ul
				className="chooser-cards"
				style={{ "--specs": rows.length + 1 } as CSSProperties}
			>
				{products.map((product, index) => (
					<li key={product.id}>
						<ChooserCard
							product={product}
							verdict={
								picked && (picked.winner === index ? "picked" : "passed")
							}
						>
							<Spec
								label="ფასი"
								best={cheapest === index}
								active={picked?.key === "price"}
							>
								<ProductPrice product={product} className="m-0" />
							</Spec>
							{rows.map((row) => (
								<Spec
									key={row.key}
									label={row.label}
									best={row.winner === index}
									active={picked?.key === row.key}
								>
									<SpecValue row={row} index={index} />
								</Spec>
							))}
						</ChooserCard>
					</li>
				))}
			</ul>
			<div className="chooser-footer">
				{shared.length > 0 ? (
					<p>
						<strong>
							{products.length === 2 ? "ორივეს აქვს:" : "ყველას აქვს:"}
						</strong>{" "}
						{shared.join(" · ")}
					</p>
				) : null}
				<ChatButton variant="quiet" size="text">
					დაგეხმარებით არჩევანში
				</ChatButton>
			</div>
		</section>
	);
}

function PriorityPicker({
	options,
	onSelect,
}: {
	options: readonly { key: string; priority: string }[];
	onSelect: (key: string) => void;
}) {
	const name = useId();
	return (
		<fieldset className="chooser-priorities">
			<legend>რა არის შენთვის მთავარი?</legend>
			{options.map(({ key, priority }) => (
				<label key={key} className="choice-chip pressable">
					<input
						type="radio"
						name={name}
						value={key}
						defaultChecked={key === undecided.key}
						onChange={() => onSelect(key)}
						className="sr-only"
					/>
					{priority}
				</label>
			))}
		</fieldset>
	);
}

function ChooserCard({
	product,
	verdict,
	children,
}: {
	product: PublicProduct;
	verdict: "picked" | "passed" | undefined;
	children: ReactNode;
}) {
	const image = coverImage(product);
	const to = { to: "/products/$slug", params: { slug: product.slug } } as const;
	const motion = productLinkMotion(image);
	return (
		<article
			className="chooser-card"
			data-product
			data-tone={productTone(product)}
			data-verdict={verdict}
		>
			<Link
				{...to}
				className="chooser-card-image product-image-link"
				tabIndex={-1}
				aria-hidden="true"
				{...motion}
			>
				<div data-product-frame>
					{image ? (
						<img
							{...productImageProps(image, imageSizes)}
							alt=""
							width="300"
							height="200"
							loading="lazy"
							decoding="async"
							className="product-image"
						/>
					) : null}
				</div>
				{verdict === "picked" ? (
					<span className="chooser-recommended">ჩვენი რჩევა</span>
				) : null}
			</Link>
			<h3>{product.name}</h3>
			<dl>{children}</dl>
			<Link
				{...to}
				className={buttonClass({
					variant: verdict ? buttonByVerdict[verdict] : "glass",
					size: "compact",
					className: "action-link",
				})}
				aria-label={`დეტალები — ${product.name}`}
				{...motion}
			>
				დეტალები
				<ArrowRight className="action-arrow" size={15} aria-hidden="true" />
			</Link>
		</article>
	);
}

function Spec({
	label,
	best,
	active,
	children,
}: {
	label: string;
	best: boolean;
	active: boolean;
	children: ReactNode;
}) {
	return (
		<div className="chooser-spec" data-best={best} data-active={active}>
			<dt>{label}</dt>
			<dd>
				{children}
				{best ? (
					<Check size={16} strokeWidth={2.5} aria-label="უკეთესი" role="img" />
				) : null}
			</dd>
		</div>
	);
}

/** A missing spec is "not stated", never "not included": we only know the list. */
function SpecValue({ row, index }: { row: ComparisonRow; index: number }) {
	const lines = row.values[index];
	if (!lines.length)
		return (
			<span>
				<span aria-hidden="true">—</span>
				<span className="sr-only">არ არის მითითებული</span>
			</span>
		);
	return (
		<span>
			{lines.map((line) => (
				<span key={line} className="block">
					{line}
				</span>
			))}
		</span>
	);
}
