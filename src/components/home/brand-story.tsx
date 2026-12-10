import { ChatButton } from "../contact/chat-button.tsx";

export function BrandStory() {
	return (
		<section className="site-container home-section">
			<div className="brand-story grid gap-8 px-5 py-9 sm:p-12 lg:grid-cols-2 lg:gap-16 lg:p-16">
				<div>
					<h2 className="heading-section m-0 max-w-[24ch]">
						ზრუნვას არ სჭირდება
						<br />
						განსაკუთრებული მიზეზი.
					</h2>
				</div>
				<div className="flex flex-col items-start justify-center">
					<p className="text-reading mb-6">
						ჩვენ გვჯერა პატარა, ყოველდღიური რიტუალების. თუ ჯერ არ იცი, რომელი
						მოწყობილობა შეგეფერება, მოგვწერე. ერთად შევარჩიოთ ის, რაც შენ
						გჭირდება.
					</p>
					<ChatButton>დაგეხმარებით არჩევანში</ChatButton>
				</div>
			</div>
		</section>
	);
}
