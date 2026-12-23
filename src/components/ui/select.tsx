import type { ComponentProps } from "react";
import { cn } from "../../lib/utils.ts";

/**
 * Native <select>. Browsers with `appearance: base-select` get a branded
 * picker; the rest, phones included, keep the system one (see controls.css).
 */
export function Select<Value extends string>({
	options,
	className,
	...props
}: Omit<ComponentProps<"select">, "children"> & {
	options: readonly { value: Value; label: string }[];
}) {
	return (
		<select className={cn("select", className)} {...props}>
			{options.map(({ value, label }) => (
				<option key={value} value={value}>
					{label}
				</option>
			))}
		</select>
	);
}
