interface CloudinaryImage {
	cloudName: string;
	version?: string;
	publicId: string;
}

const productWidths = [160, 240, 320, 400, 480, 640, 800, 960, 1200];
const thumbnailWidths = [80, 160];

/** Null for anything we must not rewrite: local, signed or transformed URLs. */
function parseCloudinaryImage(src: string): CloudinaryImage | null {
	const match =
		/^https:\/\/res\.cloudinary\.com\/([\w-]+)\/image\/upload\/(?:v(\d+)\/)?([^?#,]+)$/.exec(
			src,
		);
	if (!match) return null;
	const [, cloudName, version, publicId] = match;
	if (/^(?:s--|(?:c|w|h|f|q|e|t|a|ar|dpr)_)/.test(publicId)) return null;
	return { cloudName, version, publicId };
}

/** Delivery URL: scaled, with automatic quality and (by default) format. */
function imageUrl(
	{ cloudName, version, publicId }: CloudinaryImage,
	width: number,
	format: "auto" | "jpg" = "auto",
) {
	const path = version ? `v${version}/${publicId}` : publicId;
	return `https://res.cloudinary.com/${cloudName}/image/upload/c_scale,w_${width}/f_${format}/q_auto/${path}`;
}

export function cloudinaryUrl(
	src: string,
	width: number,
	format: "auto" | "jpg" = "auto",
) {
	const image = parseCloudinaryImage(src);
	return image ? imageUrl(image, width, format) : src;
}

export function productImageProps(
	src: string,
	sizes: string,
	variant: "product" | "thumbnail" = "product",
) {
	const image = parseCloudinaryImage(src);
	if (!image) return { src };
	const thumbnail = variant === "thumbnail";
	const widths = thumbnail ? thumbnailWidths : productWidths;
	return {
		src: imageUrl(image, thumbnail ? 160 : 800),
		srcSet: widths
			.map((width) => `${imageUrl(image, width)} ${width}w`)
			.join(", "),
		sizes,
	};
}
