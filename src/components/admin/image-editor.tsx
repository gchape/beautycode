import { ImagePlus, Trash2, Upload } from "lucide-react";
import { useId, useState } from "react";
import type { ProductImage } from "../../data/catalog.ts";
import { maxImageUploadBytes } from "../../data/image-types.ts";
import { productImageProps } from "../../lib/product-images.ts";
import { Button } from "../ui/button.tsx";
import { Input } from "../ui/input.tsx";
import { LoadingSpinner } from "../ui/loading-spinner.tsx";
import { Field } from "./field.tsx";

const accept = "image/jpeg,image/png,image/webp,image/avif";

/** One photo per product: upload, replace, describe or remove it. */
export function ImageEditor({
	image,
	onChange,
	busy,
	error,
	onUpload,
}: {
	image?: ProductImage;
	onChange: (photo?: ProductImage) => void;
	busy: boolean;
	error?: string;
	onUpload: (file: File) => void;
}) {
	const [dragging, setDragging] = useState(false);
	const inputId = useId();
	const pick = (files: FileList | null) => {
		const file = files?.[0];
		if (file && !busy) onUpload(file);
	};
	const fileInput = (
		<input
			id={inputId}
			type="file"
			className="sr-only"
			accept={accept}
			disabled={busy}
			onChange={(event) => {
				pick(event.target.files);
				event.target.value = "";
			}}
		/>
	);
	return (
		<div className="grid min-w-0 gap-3">
			{image ? (
				<div className="admin-photo">
					<div className="admin-image-frame">
						<img
							{...productImageProps(image.url, "10rem", "thumbnail")}
							alt={image.alt || "პროდუქტის ფოტო"}
							width="160"
							height="160"
							className="size-full object-contain p-2 mix-blend-multiply"
						/>
						{busy ? (
							<span className="admin-photo-busy">
								<LoadingSpinner size={22} />
							</span>
						) : null}
					</div>
					<div className="grid min-w-0 content-start gap-3">
						<Field
							label="ფოტოს აღწერა"
							hint="ეხმარება Google-ს და ეკრანის წამკითხველს."
						>
							<Input
								placeholder="რა ჩანს ფოტოზე?"
								maxLength={200}
								value={image.alt}
								onChange={(event) =>
									onChange({ ...image, alt: event.target.value })
								}
							/>
						</Field>
						<div className="flex flex-wrap gap-2">
							<Button size="compact" variant="outline" className="px-4" asChild>
								<label htmlFor={inputId} aria-disabled={busy || undefined}>
									{fileInput}
									<Upload size={15} aria-hidden="true" />
									{busy ? "იტვირთება…" : "შეცვლა"}
								</label>
							</Button>
							<Button
								size="compact"
								variant="ghost"
								className="px-3 text-destructive hover:bg-destructive-surface"
								disabled={busy}
								onClick={() => onChange()}
							>
								<Trash2 size={15} aria-hidden="true" />
								წაშლა
							</Button>
						</div>
					</div>
				</div>
			) : (
				<label
					htmlFor={inputId}
					className="admin-dropzone"
					data-dragging={dragging || undefined}
					data-disabled={busy || undefined}
					onDragOver={(event) => {
						if (busy) return;
						event.preventDefault();
						setDragging(true);
					}}
					onDragLeave={() => setDragging(false)}
					onDrop={(event) => {
						event.preventDefault();
						setDragging(false);
						pick(event.dataTransfer.files);
					}}
				>
					{fileInput}
					{busy ? (
						<LoadingSpinner size={22} />
					) : (
						<ImagePlus size={22} className="text-brand" aria-hidden="true" />
					)}
					<span className="font-semibold">
						{busy ? "ფოტო იტვირთება…" : "ჩააგდე ფოტო აქ ან აირჩიე ფაილი"}
					</span>
					<span className="text-caption text-muted-foreground">
						JPG, PNG, WebP, AVIF · {maxImageUploadBytes / 1024 / 1024} MB-მდე
					</span>
				</label>
			)}
			{error ? (
				<p role="alert" className="admin-inline-error">
					{error}
				</p>
			) : null}
		</div>
	);
}
