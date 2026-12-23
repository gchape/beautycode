import { orderSteps } from "../../data/order-steps.ts";
import { SectionHeading } from "../layout/section-heading.tsx";

/** Ordering by chat is unusual, so say what happens after the button. */
export function OrderSteps() {
	return (
		<section className="section-block">
			<SectionHeading title="როგორ ხდება შეკვეთა" />
			<ol className="order-steps">
				{orderSteps.map(({ title, text }) => (
					<li key={title}>
						<h3>{title}</h3>
						<p>{text}</p>
					</li>
				))}
			</ol>
		</section>
	);
}
