import { coverImage, type PublicProduct } from "../../data/catalog.ts";
import { productImageProps } from "../../lib/product-images.ts";
import { ChatButton } from "../contact/chat-button.tsx";

/** The statement, with the whole range lined up underneath it. */
export function BrandStory({ products }: { products: PublicProduct[] }) {
	const lineup = products.flatMap((product) => {
		const image = coverImage(product);
		return image ? [{ id: product.id, image }] : [];
	});
	return (
		<section className="brand-story">
			<div className="site-container">
				<h2 className="heading-title m-0 max-w-[22ch]">
					ზრუნვას არ სჭირდება განსაკუთრებული მიზეზი.
				</h2>
				<p>
					ჩვენ გვჯერა პატარა, ყოველდღიური რიტუალების. თუ ჯერ არ იცი, რომელი
					მოწყობილობა შეგეფერება, მოგვწერე. ერთად შევარჩიოთ ის, რაც შენ
					გჭირდება.
				</p>
				<ChatButton variant="light" size="lg">
					დაგეხმარებით არჩევანში
				</ChatButton>
			</div>
			{lineup.length > 0 ? (
				<div className="brand-lineup" aria-hidden="true">
					{lineup.map(({ id, image }) => (
						<img
							key={id}
							{...productImageProps(image, "auto, (width < 640px) 34vw, 18vw")}
							alt=""
							width="320"
							height="320"
							loading="lazy"
							decoding="async"
						/>
					))}
				</div>
			) : null}
		</section>
	);
}
