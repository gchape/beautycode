import { type RefObject, useEffect, useState } from "react";

/** Whether the element is on screen; `true` until the first measurement. */
export function useInView(ref: RefObject<Element | null>) {
	const [inView, setInView] = useState(true);
	useEffect(() => {
		const element = ref.current;
		if (!element) return;
		const observer = new IntersectionObserver((entries) => {
			setInView(entries.at(-1)?.isIntersecting ?? true);
		});
		observer.observe(element);
		return () => observer.disconnect();
	}, [ref]);
	return inView;
}
