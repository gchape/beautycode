import { useEffect, useRef } from "react";

/**
 * When an editor closes, put focus back on the row that opened it so
 * keyboard users continue where they were.
 */
export function useReturnFocus(open: string | undefined) {
	const last = useRef<string | undefined>(undefined);
	useEffect(() => {
		if (open) {
			last.current = open;
			return;
		}
		const id = last.current;
		last.current = undefined;
		if (!id) return;
		const row = document.querySelector<HTMLElement>(
			`[role="tabpanel"][data-state="active"] [data-edit="${CSS.escape(id)}"]`,
		);
		row?.focus({ preventScroll: true });
		row?.scrollIntoView({ block: "center" });
	}, [open]);
}
