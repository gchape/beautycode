import { Link } from "@tanstack/react-router";
import { ArrowRight, Phone } from "lucide-react";
import { faq } from "../../data/faq.ts";
import { site } from "../../data/site.ts";
import { ChatButton } from "../contact/chat-button.tsx";
import { buttonClass } from "../ui/button.tsx";
import { Disclosure } from "../ui/disclosure.tsx";

/** The same copy is published as FAQPage structured data on the home route. */
export function HomeFaq() {
	return (
		<section
			id="faq"
			aria-labelledby="faq-title"
			className="site-container section-block faq"
		>
			<div className="faq-intro">
				<h2 id="faq-title" className="heading-section mb-3">
					ხშირად დასმული კითხვები
				</h2>
				<p className="text-reading mb-6">
					ვერ იპოვე პასუხი? მოგვწერე ჩატში ან დაგვირეკე და დაგეხმარებით.
				</p>
				<div className="flex flex-wrap gap-2">
					<ChatButton size="compact">მოგვწერე</ChatButton>
					<a
						href={`tel:${site.phone.e164}`}
						className={buttonClass({ variant: "outline", size: "compact" })}
					>
						<Phone size={15} aria-hidden="true" />
						{site.phone.display}
					</a>
				</div>
			</div>
			<div className="disclosure-group">
				{faq.map(({ question, answer, link }) => (
					<Disclosure key={question} title={question} name="faq">
						<p>{answer}</p>
						{link ? (
							<Link to={link.to} hash={link.hash} className="text-link">
								{link.label}
								<ArrowRight
									className="action-arrow"
									size={15}
									aria-hidden="true"
								/>
							</Link>
						) : null}
					</Disclosure>
				))}
			</div>
		</section>
	);
}
