export const imageTypes = {
	"image/webp": "webp",
	"image/png": "png",
	"image/jpeg": "jpg",
	"image/avif": "avif",
} as const;

export type ImageType = keyof typeof imageTypes;

export const imageTypeNames = Object.keys(imageTypes) as [
	ImageType,
	...ImageType[],
];

export const maxImageUploadBytes = 5 * 1024 * 1024;
/** Each product has exactly one photo; the server rejects more. */
export const maxImagesPerProduct = 1;
