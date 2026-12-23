/**
 * How an order works, in the customer's words. The facts come from
 * data/policies/delivery.json (and data/faq.ts); update them together.
 */
export const orderSteps = [
	{
		title: "მოგვწერე ჩატში",
		text: "დააჭირე „შეკვეთა ჩატში“. პროდუქტის სახელი, ფასი და ბმული შეტყობინებას თავისით დაერთვება.",
	},
	{
		title: "შევათანხმოთ დეტალები",
		text: "დავაზუსტებთ მისამართსა და გადახდას: გადარიცხვით ან ნაღდი ანგარიშსწორებით კურიერთან.",
	},
	{
		title: "მიიღე შეკვეთა",
		text: "მიწოდება უფასოა მთელ საქართველოში, დამუშავებიდან არაუგვიანეს 10 დღეში. ჩაბარებისას შეამოწმე ნივთი.",
	},
] as const;
