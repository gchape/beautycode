import { X } from "lucide-react";
import {
	type MouseEvent,
	type ReactNode,
	useEffect,
	useId,
	useRef,
	useState,
} from "react";
import { cn } from "../../lib/utils.ts";
import { Button } from "./button.tsx";

/**
 * Modal panel on the native <dialog>: the browser provides the top layer,
 * focus trap, focus return, Escape and an inert page. Motion is CSS only.
 */
export function Sheet({
	open,
	onClose,
	side,
	title,
	description,
	footer,
	className,
	children,
}: {
	open: boolean;
	onClose: () => void;
	side: "right" | "bottom";
	title: string;
	description: string;
	footer: ReactNode;
	className?: string;
	children: ReactNode;
}) {
	const dialog = useRef<HTMLDialogElement>(null);
	const id = useId();
	// Contents mount on first open and then stay, so the exit can animate.
	const [mounted, setMounted] = useState(open);
	if (open && !mounted) setMounted(true);

	useEffect(() => {
		const element = dialog.current;
		if (!element || element.open === open) return;
		if (open) element.showModal();
		else element.close();
	}, [open]);

	return (
		// biome-ignore lint/a11y/useKeyWithClickEvents: Escape is built into <dialog>; this only adds backdrop clicks.
		<dialog
			ref={dialog}
			className={cn("sheet", className)}
			data-side={side}
			closedby="any"
			aria-labelledby={`${id}-title`}
			aria-describedby={`${id}-description`}
			onClose={onClose}
			onClick={closeFromBackdrop}
		>
			{mounted ? (
				<>
					<div className="sheet-header">
						<div>
							<h2 id={`${id}-title`} className="m-0 text-subheading">
								{title}
							</h2>
							<p
								id={`${id}-description`}
								className="mt-0.5 mb-0 text-sm text-muted-foreground"
							>
								{description}
							</p>
						</div>
						<Button
							variant="secondary"
							size="icon"
							aria-label="დახურვა"
							onClick={onClose}
						>
							<X size={18} aria-hidden="true" />
						</Button>
					</div>
					<div className="sheet-body">{children}</div>
					<div className="sheet-footer">{footer}</div>
				</>
			) : null}
		</dialog>
	);
}

/** Light dismiss for browsers without `closedby` (Safari). */
function closeFromBackdrop(event: MouseEvent<HTMLDialogElement>) {
	const dialog = event.currentTarget;
	const native = "closedBy" in HTMLDialogElement.prototype;
	if (native || event.target !== dialog) return;
	const { top, right, bottom, left } = dialog.getBoundingClientRect();
	const inside =
		event.clientY >= top &&
		event.clientY <= bottom &&
		event.clientX >= left &&
		event.clientX <= right;
	if (!inside) dialog.close();
}
