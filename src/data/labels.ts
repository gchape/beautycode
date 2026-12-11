export const stockLabels = {
	in_stock: "მარაგშია",
	out_of_stock: "არ არის მარაგში",
	preorder: "წინასწარი შეკვეთა",
} as const;

export type StockStatus = keyof typeof stockLabels;
export type CategoryIcon = "wind" | "sparkles" | "droplet" | "smile";
