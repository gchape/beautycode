import { Link } from "@tanstack/react-router";
import { ArrowRight, Phone, Plus } from "lucide-react";
import { faq } from "../../data/faq.ts";
import { site } from "../../data/site.ts";
import { ChatButton } from "../contact/chat-button.tsx";
import { Button } from "../ui/button.tsx";

/**
 * Native <details>: answers stay in the server HTML (crawlers, AI answer
 * engines, find-in-page) and open without JavaScript. The same copy is
 * published as FAQPage structured data on the home route.
 */
export function HomeFaq() {
	return (
		<section
			id="faq"
			aria-labelledby="faq-title"
			className="site-container home-section mb-16 grid gap-8 lg:grid-cols-[1fr_1.6fr] lg:gap-16"
		>
			<div className="lg:sticky lg:top-8 lg:self-start">
				<span className="text-eyebrow mb-2 block">კითხვები</span>
				<h2 id="faq-title" className="heading-section mb-3">
					ხშირად დასმული კითხვები
				</h2>
				<p className="text-body text-muted-foreground">
					შეკვეთა, გადახდა, მიწოდება და დაბრუნება: ყველაფერი, რაც ყიდვამდე უნდა
					იცოდე.
				</p>
				<div className="faq-help">
					<p className="m-0 font-semibold">ვერ იპოვე პასუხი?</p>
					<p className="mt-1 mb-4 text-sm text-muted-foreground">
						მოგვწერე ჩატში ან დაგვირეკე და დაგეხმარებით.
					</p>
					<div className="flex flex-wrap gap-2">
						<ChatButton size="compact" className="px-4">
							მოგვწერე
						</ChatButton>
						<Button asChild variant="outline" size="compact" className="px-4">
							<a href={`tel:${site.phone.e164}`}>
								<Phone size={15} aria-hidden="true" />
								{site.phone.display}
							</a>
						</Button>
					</div>
				</div>
			</div>
			<div className="grid content-start gap-3">
				{faq.map(({ question, answer, link }) => (
					<details key={question} className="faq-item">
						<summary>
							<span className="text-body font-semibold leading-snug">
								{question}
							</span>
							<span className="faq-icon" aria-hidden="true">
								<Plus size={16} />
							</span>
						</summary>
						<div className="faq-answer">
							<p className="m-0">{answer}</p>
							{link ? (
								<Link
									to={link.to}
									hash={link.hash}
									className="action-link mt-3 inline-flex items-center gap-1.5 font-semibold text-foreground underline underline-offset-4 hover:text-brand"
								>
									{link.label}
									<ArrowRight
										className="action-arrow"
										size={15}
										aria-hidden="true"
									/>
								</Link>
							) : null}
						</div>
					</details>
				))}
			</div>
		</section>
	);
}
