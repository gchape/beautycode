import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "../../lib/utils.ts";

const buttonVariants = cva(
	// Pill-shaped actions. `pressable` is the shared press feedback (motion.css).
	"pressable inline-flex max-w-full min-w-0 shrink-0 items-center justify-center rounded-full border border-transparent text-sm font-semibold disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:shrink-0",
	{
		variants: {
			variant: {
				default: "bg-primary text-primary-foreground hover:bg-primary-hover",
				outline:
					"border-border-strong bg-transparent hover:border-brand-muted hover:bg-muted",
				secondary:
					"bg-secondary text-secondary-foreground hover:bg-secondary-hover",
				ghost: "bg-transparent hover:bg-muted",
				/** On a product-coloured surface. */
				glass: "bg-background/60 hover:bg-background/90",
				/** On the dark brand surface. */
				light: "bg-background text-foreground hover:bg-secondary",
				/** Repeated per card, so it stays quiet: text, no box. */
				quiet:
					"justify-start underline decoration-border-strong underline-offset-[0.35em] hover:decoration-current",
			},
			size: {
				default: "min-h-12 gap-2.5 px-6 py-3",
				compact: "min-h-11 gap-2 px-4 py-1.5 sm:min-h-10",
				lg: "min-h-13 gap-2.5 px-8 py-3.5 text-body",
				icon: "size-11",
				text: "min-h-11 gap-2 py-1",
			},
		},
		defaultVariants: { variant: "default", size: "default" },
	},
);

type ButtonStyle = VariantProps<typeof buttonVariants> & { className?: string };

/** Button look for links: `<Link className={buttonClass({ size: "lg" })}>`. */
export const buttonClass = ({ className, ...variants }: ButtonStyle = {}) =>
	cn(buttonVariants(variants), className);

export function Button({
	className,
	variant,
	size,
	type = "button",
	...props
}: ComponentProps<"button"> & ButtonStyle) {
	return (
		<button
			type={type}
			className={buttonClass({ variant, size, className })}
			{...props}
		/>
	);
}
