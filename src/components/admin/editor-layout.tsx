import { ArrowLeft } from "lucide-react";
import { type FormEvent, type ReactNode, useEffect, useRef } from "react";
import { useFormDirty } from "../../lib/admin/use-form-dirty.ts";
import { Button } from "../ui/button.tsx";
import { LoadingSpinner } from "../ui/loading-spinner.tsx";
import { FormError } from "./form-error.tsx";

/**
 * Shared editor page: header, main column plus a settings sidebar, error
 * summary and a sticky save bar. Leaving without saving discards changes.
 */
export function EditorFrame({
	eyebrow,
	title,
	backLabel,
	headerExtra,
	aside,
	children,
	extraState = "",
	isNew,
	pending,
	uploading = false,
	error,
	onSubmit,
	onClose,
}: {
	eyebrow: string;
	title: string;
	backLabel: string;
	headerExtra?: ReactNode;
	aside?: ReactNode;
	children: ReactNode;
	/** Serialised state kept outside form fields (e.g. images). */
	extraState?: string;
	isNew: boolean;
	pending: boolean;
	uploading?: boolean;
	error: unknown;
	/** Resolves when saved; the editor then closes. */
	onSubmit: (form: FormData) => Promise<unknown>;
	onClose: () => void;
}) {
	const form = useRef<HTMLFormElement>(null);
	const heading = useRef<HTMLHeadingElement>(null);
	const dirty = useFormDirty(form, extraState);
	const busy = pending || uploading;

	useEffect(() => {
		heading.current?.focus({ preventScroll: true });
		window.scrollTo({ top: 0 });
	}, []);

	useEffect(() => {
		const save = (event: KeyboardEvent) => {
			if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "s") {
				event.preventDefault();
				form.current?.requestSubmit();
			}
		};
		window.addEventListener("keydown", save);
		return () => window.removeEventListener("keydown", save);
	}, []);

	async function submit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		if (busy || (!dirty && !isNew)) return;
		try {
			await onSubmit(new FormData(event.currentTarget));
		} catch {
			return; // Shown by the error summary.
		}
		onClose();
	}

	const status = pending
		? "ინახება…"
		: uploading
			? "ფოტოები იტვირთება…"
			: dirty
				? "შეუნახავი ცვლილებები"
				: isNew
					? "შეავსე ველები და შეინახე"
					: "ცვლილებები არ არის";

	return (
		<form
			ref={form}
			onSubmit={submit}
			className="admin-editor"
			aria-busy={busy}
		>
			<div className="admin-editor-header">
				<Button
					variant="ghost"
					size="icon-lg"
					onClick={onClose}
					disabled={pending}
					aria-label={backLabel}
				>
					<ArrowLeft size={18} aria-hidden="true" />
				</Button>
				<div className="min-w-0 flex-1">
					<p className="m-0 text-caption font-semibold text-muted-foreground">
						{eyebrow}
					</p>
					<h2
						ref={heading}
						tabIndex={-1}
						className="admin-title truncate outline-none"
					>
						{title}
					</h2>
				</div>
				{headerExtra}
			</div>
			<fieldset disabled={pending} className="admin-editor-grid">
				<legend className="sr-only">{title}</legend>
				<div className="admin-editor-main">{children}</div>
				{aside ? <div className="admin-editor-aside">{aside}</div> : null}
			</fieldset>
			<FormError error={error} />
			<div className="admin-savebar" data-dirty={dirty || undefined}>
				<p className="admin-savebar-status" role="status">
					{busy ? <LoadingSpinner size={15} /> : <span className="admin-dot" />}
					{status}
				</p>
				<Button
					size="compact"
					variant="outline"
					className="px-4"
					disabled={pending}
					onClick={onClose}
				>
					გაუქმება
				</Button>
				<Button
					size="compact"
					type="submit"
					className="min-w-28 px-5"
					disabled={busy || (!dirty && !isNew)}
					title="შენახვა (Ctrl+S)"
				>
					შენახვა
				</Button>
			</div>
		</form>
	);
}

export function EditorSection({
	title,
	description,
	children,
}: {
	title: string;
	description?: string;
	children: ReactNode;
}) {
	return (
		<section className="admin-card">
			<div className="mb-4">
				<h3 className="m-0 text-body font-semibold">{title}</h3>
				{description ? (
					<p className="mt-1 mb-0 text-sm text-muted-foreground">
						{description}
					</p>
				) : null}
			</div>
			<div className="grid min-w-0 gap-5">{children}</div>
		</section>
	);
}
