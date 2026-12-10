import { cloneElement, type ReactElement, type ReactNode, useId } from "react";
import { cn } from "../../lib/utils.ts";

export function Field({
	label,
	hint,
	className,
	children,
}: {
	label: string;
	hint?: ReactNode;
	className?: string;
	children: ReactElement<{
		id?: string;
		required?: boolean;
		"aria-describedby"?: string;
	}>;
}) {
	const generatedId = useId();
	const id = children.props.id ?? generatedId;
	const describedBy =
		[children.props["aria-describedby"], hint ? `${id}-hint` : ""]
			.filter(Boolean)
			.join(" ") || undefined;
	return (
		<div className={cn("flex min-w-0 flex-col gap-2 text-sm", className)}>
			<label htmlFor={id} className="font-medium leading-relaxed">
				{label}
				{children.props.required && (
					<>
						<span aria-hidden="true" className="ml-1 text-ring">
							*
						</span>
						<span className="sr-only"> (აუცილებელი)</span>
					</>
				)}
			</label>
			{cloneElement(children, { id, "aria-describedby": describedBy })}
			{hint && (
				<p
					id={`${id}-hint`}
					className="m-0 text-caption leading-relaxed text-muted-foreground"
				>
					{hint}
				</p>
			)}
		</div>
	);
}
