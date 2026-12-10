import { useState } from "react";
import type { AdminProduct } from "../../data/catalog.ts";
import { Textarea } from "../ui/textarea.tsx";
import { Field } from "./field.tsx";

const seoLimit = 300;
const lines = (value: string) =>
	value.split(/\r?\n/).filter((line) => line.trim()).length;

export function ProductDescriptionFields({
	product,
}: {
	product?: AdminProduct;
}) {
	const [features, setFeatures] = useState(
		() => product?.features?.length ?? 0,
	);
	const [seo, setSeo] = useState(() => product?.meta_description?.length ?? 0);
	return (
		<>
			<Field label="აღწერა" hint="რისთვისაა პროდუქტი და როგორ გამოიყენება.">
				<Textarea
					name="description"
					rows={6}
					maxLength={10000}
					defaultValue={product?.description}
					placeholder="რა უნდა იცოდეს მომხმარებელმა ამ პროდუქტზე?"
				/>
			</Field>
			<Field
				label="მახასიათებლები"
				hint={`თითო ხაზზე ერთი მახასიათებელი · ${features} ჩანაწერი`}
			>
				<Textarea
					name="features"
					rows={5}
					defaultValue={product?.features?.join("\n")}
					placeholder={"გაგრილების ფუნქცია\nსიმძლავრის 5 დონე"}
					onChange={(event) => setFeatures(lines(event.target.value))}
				/>
			</Field>
			<Field
				label="SEO აღწერა"
				hint={`ჩანს Google-ის შედეგებში · ${seo} / ${seoLimit}`}
			>
				<Textarea
					name="meta_description"
					rows={3}
					maxLength={seoLimit}
					defaultValue={product?.meta_description}
					placeholder="პროდუქტის მოკლე მიმოხილვა"
					onChange={(event) => setSeo(event.target.value.length)}
				/>
			</Field>
		</>
	);
}
