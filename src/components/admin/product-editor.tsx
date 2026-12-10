import { useMutation } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { useState } from "react";
import type {
	AdminProduct,
	Category,
	ProductImage,
} from "../../data/catalog.ts";
import { adminApi } from "../../lib/admin/api.ts";
import { readProductForm } from "../../lib/admin/product-form.ts";
import { uploadImage } from "../../lib/admin/upload.ts";
import { Button } from "../ui/button.tsx";
import { EditorFrame, EditorSection } from "./editor-layout.tsx";
import { ImageEditor } from "./image-editor.tsx";
import { ProductDescriptionFields } from "./product-description-fields.tsx";
import { ProductDetailsFields } from "./product-details-fields.tsx";
import {
	ProductPriceFields,
	ProductVisibilityFields,
} from "./product-pricing-fields.tsx";

export function ProductEditor({
	product,
	categories,
	onSaved,
	onClose,
}: {
	product?: AdminProduct;
	categories: Category[];
	onSaved: () => Promise<void>;
	onClose: () => void;
}) {
	const [original] = useState(product?.images[0]);
	const [photo, setPhoto] = useState<ProductImage | undefined>(original);
	const upload = useMutation({
		mutationFn: uploadImage,
		onSuccess: (url) => setPhoto({ url, alt: "" }),
	});
	const save = useMutation({
		mutationFn: (form: FormData) => {
			const keepGallery = product && original?.url === photo?.url;
			const images = keepGallery ? undefined : photo ? [photo] : [];
			const caption =
				keepGallery && original?.alt !== photo?.alt ? photo : undefined;
			return adminApi(
				"products",
				readProductForm(form, images, product?.id, caption),
			);
		},
		onSuccess: onSaved,
	});
	return (
		<EditorFrame
			eyebrow={product ? "პროდუქტის რედაქტირება" : "პროდუქტები"}
			title={product?.name ?? "ახალი პროდუქტი"}
			backLabel="პროდუქტების სიაში დაბრუნება"
			isNew={!product}
			pending={save.isPending}
			uploading={upload.isPending}
			error={save.error}
			extraState={JSON.stringify(photo ?? null)}
			onSubmit={(form) => save.mutateAsync(form)}
			onClose={onClose}
			headerExtra={
				product?.status === "published" ? (
					<Button size="compact" variant="outline" className="px-4" asChild>
						<Link
							to="/products/$slug"
							params={{ slug: product.slug }}
							target="_blank"
							rel="noopener noreferrer"
						>
							<span className="max-sm:sr-only">საიტზე ნახვა</span>
							<ArrowUpRight size={16} aria-hidden="true" />
						</Link>
					</Button>
				) : null
			}
			aside={
				<>
					<EditorSection title="ხილვადობა">
						<ProductVisibilityFields product={product} />
					</EditorSection>
					<EditorSection title="ფასი და მარაგი">
						<ProductPriceFields product={product} />
					</EditorSection>
				</>
			}
		>
			<EditorSection title="ძირითადი ინფორმაცია">
				<div className="grid min-w-0 gap-5 sm:grid-cols-2">
					<ProductDetailsFields product={product} categories={categories} />
				</div>
			</EditorSection>
			<EditorSection title="აღწერა">
				<ProductDescriptionFields product={product} />
			</EditorSection>
			<EditorSection
				title="ფოტო"
				description={
					product && product.images.length > 1
						? `გალერეაში ${product.images.length} ფოტოა. ფოტოს შეცვლა ან წაშლა მთელ გალერეას ეხება.`
						: undefined
				}
			>
				<ImageEditor
					image={photo}
					onChange={setPhoto}
					busy={upload.isPending}
					error={upload.error?.message}
					onUpload={upload.mutate}
				/>
			</EditorSection>
		</EditorFrame>
	);
}
