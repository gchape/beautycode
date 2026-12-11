import { CheckIcon, ChevronDownIcon } from "lucide-react";
import { Select as SelectPrimitive } from "radix-ui";
import { cn } from "../../lib/utils.ts";
import { type FormControlProps, formControlVariants } from "./form-control.ts";

export interface SelectOption {
	value: string;
	label: string;
}

// Radix reserves "" for "no selection", but filters use it for "all".
const EMPTY_VALUE = "__empty";
const encode = (value: string | undefined) =>
	value === "" ? EMPTY_VALUE : value;
const decode = (value: string) => (value === EMPTY_VALUE ? "" : value);

/**
 * Styled replacement for <select>. With `name`, Radix renders a hidden native
 * select, so it still submits through FormData like the original.
 */
export function Select({
	options,
	value,
	defaultValue,
	onValueChange,
	name,
	id,
	placeholder,
	required,
	density,
	className,
	disabled,
	...labelling
}: {
	options: readonly SelectOption[];
	value?: string;
	defaultValue?: string;
	onValueChange?: (value: string) => void;
	name?: string;
	id?: string;
	/** Shown until a value is picked (pair with an undefined defaultValue). */
	placeholder?: string;
	required?: boolean;
	className?: string;
	disabled?: boolean;
	"aria-label"?: string;
	"aria-labelledby"?: string;
	"aria-describedby"?: string;
} & FormControlProps) {
	return (
		<SelectPrimitive.Root
			value={encode(value)}
			defaultValue={encode(defaultValue)}
			onValueChange={
				onValueChange ? (next) => onValueChange(decode(next)) : undefined
			}
			name={name}
			required={required}
			disabled={disabled}
		>
			<SelectPrimitive.Trigger
				id={id}
				data-slot="select"
				className={cn(
					formControlVariants({ density }),
					"group flex cursor-pointer items-center justify-between gap-2 text-left data-[placeholder]:text-muted-foreground data-[state=open]:border-ring data-[state=open]:ring-[3px] data-[state=open]:ring-ring/15",
					className,
				)}
				{...labelling}
			>
				<span className="min-w-0 wrap-anywhere whitespace-normal">
					<SelectPrimitive.Value placeholder={placeholder} />
				</span>
				<SelectPrimitive.Icon asChild>
					<ChevronDownIcon
						size={16}
						className="shrink-0 text-brand-muted transition-transform duration-200 group-data-[state=open]:rotate-180"
						aria-hidden="true"
					/>
				</SelectPrimitive.Icon>
			</SelectPrimitive.Trigger>
			<SelectPrimitive.Portal>
				<SelectPrimitive.Content
					data-slot="select-content"
					position="popper"
					sideOffset={6}
					collisionPadding={12}
					className="z-50 max-h-[min(var(--radix-select-content-available-height),20rem)] max-w-[var(--radix-select-content-available-width)] min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded-2xl border border-border bg-background shadow-[var(--shadow-raised)]"
				>
					<SelectPrimitive.Viewport className="p-1.5">
						{options.map((option) => (
							<SelectPrimitive.Item
								key={option.value}
								value={encode(option.value) as string}
								className="relative flex min-h-10 cursor-pointer items-center rounded-xl py-2 pr-9 pl-3 text-sm text-foreground outline-none select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 data-[highlighted]:bg-muted data-[state=checked]:font-semibold"
							>
								<SelectPrimitive.ItemText className="min-w-0 wrap-anywhere">
									{option.label}
								</SelectPrimitive.ItemText>
								<SelectPrimitive.ItemIndicator className="absolute right-3 inline-flex text-brand">
									<CheckIcon size={16} aria-hidden="true" />
								</SelectPrimitive.ItemIndicator>
							</SelectPrimitive.Item>
						))}
					</SelectPrimitive.Viewport>
				</SelectPrimitive.Content>
			</SelectPrimitive.Portal>
		</SelectPrimitive.Root>
	);
}
