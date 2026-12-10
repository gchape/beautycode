import { getRouteApi, useNavigate } from "@tanstack/react-router";
import { useCallback } from "react";
import type { AdminTab } from "./admin-search.ts";

const adminRoute = getRouteApi("/admin");

/** Current admin tab and editor, plus a navigator that keeps URLs short. */
export function useAdminView() {
	const { tab = "products", edit: raw } = adminRoute.useSearch();
	const edit = raw === undefined ? undefined : String(raw);
	const navigate = useNavigate({ from: "/admin" });
	const go = useCallback(
		(next: { tab?: AdminTab; edit?: string | number }) =>
			navigate({
				search: {
					tab: next.tab === "products" ? undefined : next.tab,
					edit: next.edit,
				},
			}),
		[navigate],
	);
	return { tab, edit, go };
}
