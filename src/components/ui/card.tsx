import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import type * as React from "react";
import { cn } from "@/lib/utils";

const cardVariants = cva(
	"flex flex-col gap-6 rounded-xl border border-border bg-card py-6 text-card-foreground shadow-sm",
	{
		variants: {
			variant: {
				default: "",
				empty:
					"block rounded-lg border border-border bg-surface-sunken px-6 py-14 text-center shadow-none [&>svg]:mx-auto [&>svg]:mb-5 [&>svg]:text-brand-muted [&_h2]:text-subheading [&_p]:text-sm [&_p]:text-muted-foreground max-[560px]:px-4 max-[560px]:py-10",
			},
		},
		defaultVariants: { variant: "default" },
	},
);

function Card({
	className,
	variant,
	asChild = false,
	...props
}: React.ComponentProps<"div"> &
	VariantProps<typeof cardVariants> & { asChild?: boolean }) {
	const Comp = asChild ? Slot.Root : "div";
	return (
		<Comp
			data-slot="card"
			className={cn(cardVariants({ variant }), className)}
			{...props}
		/>
	);
}

export { Card };
