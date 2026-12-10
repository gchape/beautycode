import { z } from "zod";

export const adminTabs = ["products", "categories", "audit"] as const;
export type AdminTab = (typeof adminTabs)[number];

// A stored category named "New" can have the same slug as the create action.
export const categoryEditKey = (slug: string) =>
	slug === "new" ? "category:new" : slug;

/**
 * The open tab and editor live in the URL, so refresh keeps your place and
 * the browser's back button closes an editor instead of leaving the admin.
 * `edit` is a product id (a number, so URLs read `?edit=6`), a category
 * slug, or "new".
 */
export const adminSearchSchema = z.object({
	tab: z.enum(adminTabs).optional().catch(undefined),
	edit: z
		.union([z.number().int().positive(), z.string().trim().min(1).max(200)])
		.optional()
		.catch(undefined),
});

export type AdminSearch = z.infer<typeof adminSearchSchema>;
