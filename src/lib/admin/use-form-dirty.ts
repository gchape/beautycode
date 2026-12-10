import { type RefObject, useEffect, useRef, useState } from "react";

const snapshot = (form: HTMLFormElement) =>
	JSON.stringify(
		[...new FormData(form)].map(([key, value]) => [
			key,
			typeof value === "string" ? value : value.name,
		]),
	);

/**
 * True while the form differs from how it first rendered. Compares real
 * values rather than counting edits, so undoing a change clears it again.
 * `extra` covers state that lives outside form fields, such as images.
 */
export function useFormDirty(
	form: RefObject<HTMLFormElement | null>,
	extra: string,
) {
	const initial = useRef<string | null>(null);
	const initialExtra = useRef(extra);
	const [fieldsDirty, setFieldsDirty] = useState(false);
	useEffect(() => {
		const element = form.current;
		if (!element) return;
		let frame = 0;
		// Radix selects and checkboxes fill their hidden inputs after mount.
		const start = requestAnimationFrame(() => {
			initial.current ??= snapshot(element);
		});
		const check = () => {
			cancelAnimationFrame(frame);
			frame = requestAnimationFrame(() => {
				if (initial.current !== null)
					setFieldsDirty(snapshot(element) !== initial.current);
			});
		};
		const events = ["input", "change", "click"] as const;
		for (const type of events) element.addEventListener(type, check);
		return () => {
			cancelAnimationFrame(start);
			cancelAnimationFrame(frame);
			for (const type of events) element.removeEventListener(type, check);
		};
	}, [form]);
	return fieldsDirty || extra !== initialExtra.current;
}
