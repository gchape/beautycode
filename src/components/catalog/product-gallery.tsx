import { PackageOpen } from "lucide-react";
import { useState } from "react";
import type { ProductImage, PublicProduct } from "../../data/catalog.ts";
import { productImageProps } from "../../lib/product-images.ts";
import {
	gallerySizes,
	productImageTransition,
} from "../../lib/product-transition.ts";
import { cn } from "../../lib/utils.ts";
import { Button } from "../ui/button.tsx";
import { LoadingSpinner } from "../ui/loading-spinner.tsx";

/**
 * The displayed image only swaps once the requested one has loaded, so the
 * viewer never flashes empty. `requested` is the thumbnail the shopper chose;
 * `displayed` is the image currently on screen.
 */
export function ProductGallery({ product }: { product: PublicProduct }) {
	const { images } = product;
	const [requested, setRequested] = useState(0);
	const [displayed, setDisplayed] = useState(0);
	const [switchFailed, setSwitchFailed] = useState(false);
	const [displayFailed, setDisplayFailed] = useState(false);
	const [interacted, setInteracted] = useState(false);
	const current = images[displayed] ?? images[0];
	const next = requested !== displayed ? images[requested] : undefined;

	return (
		<div className="product-gallery">
			<div
				className="relative grid aspect-square place-items-center overflow-hidden rounded-2xl surface-image [&_img]:size-full [&_img]:object-contain [&_img]:p-6 [&_img]:mix-blend-multiply"
				data-product-frame
				style={{ viewTransitionName: productImageTransition }}
			>
				{current && !displayFailed ? (
					<img
						key={`${current.url}-${displayed}`}
						className={cn("absolute inset-0", interacted && "ui-fade-in")}
						{...productImageProps(current.url, gallerySizes)}
						fetchPriority="high"
						onError={() => setDisplayFailed(true)}
						alt={current.alt || product.name}
						width="800"
						height="800"
					/>
				) : (
					<GalleryPlaceholder
						failed={displayFailed}
						onRetry={() => setDisplayFailed(false)}
					/>
				)}
				{next ? (
					<>
						{/* Preload off-screen; promote it once the bytes have arrived. */}
						<img
							key={requested}
							{...productImageProps(next.url, gallerySizes)}
							className="pointer-events-none absolute inset-0 opacity-0"
							alt=""
							aria-hidden="true"
							onLoad={() => {
								setDisplayed(requested);
								setDisplayFailed(false);
							}}
							onError={() => {
								setRequested(displayed);
								setSwitchFailed(true);
							}}
						/>
						<span
							className="absolute right-4 bottom-4 rounded-full bg-background p-2 shadow-sm"
							role="status"
							aria-label="სურათი იტვირთება"
						>
							<LoadingSpinner />
						</span>
					</>
				) : null}
			</div>
			{images.length > 1 ? (
				<GalleryThumbnails
					images={images}
					selected={requested}
					onSelect={(index) => {
						setInteracted(true);
						setSwitchFailed(false);
						setRequested(index);
					}}
				/>
			) : null}
			<p
				role="status"
				className="mt-2 mb-0 min-h-6 text-sm text-muted-foreground"
			>
				{switchFailed
					? "სურათი ვერ ჩაიტვირთა. სცადე ხელახლა."
					: images.length > 1
						? `სურათი ${displayed + 1} / ${images.length}`
						: ""}
			</p>
		</div>
	);
}

function GalleryPlaceholder({
	failed,
	onRetry,
}: {
	failed: boolean;
	onRetry: () => void;
}) {
	return (
		<div className="flex flex-col items-center gap-4 p-6 text-center text-sm text-muted-foreground">
			<PackageOpen size={56} strokeWidth={1} aria-hidden="true" />
			<span>{failed ? "სურათი ვერ ჩაიტვირთა" : "სურათი მალე დაემატება"}</span>
			{failed ? (
				<Button variant="outline" size="compact" onClick={onRetry}>
					ხელახლა ცდა
				</Button>
			) : null}
		</div>
	);
}

function GalleryThumbnails({
	images,
	selected,
	onSelect,
}: {
	images: ProductImage[];
	selected: number;
	onSelect: (index: number) => void;
}) {
	return (
		<fieldset
			className="mt-3 flex min-w-0 gap-2 overflow-x-auto p-1 sm:mt-4"
			aria-label="პროდუქტის სურათები"
		>
			{images.map((image, index) => (
				<button
					type="button"
					// biome-ignore lint/suspicious/noArrayIndexKey: Gallery order is fixed for this product, and duplicate URLs are valid.
					key={`${image.url}-${index}`}
					aria-label={`სურათი ${index + 1}`}
					aria-pressed={selected === index}
					onClick={() => onSelect(index)}
					className="gallery-thumb"
				>
					<img
						{...productImageProps(image.url, "80px", "thumbnail")}
						alt=""
						width="80"
						height="80"
						loading="lazy"
					/>
				</button>
			))}
		</fieldset>
	);
}
