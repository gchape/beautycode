import { Link, useBlocker, useRouter } from "@tanstack/react-router";
import { ChevronRight, Grid2X2, type LucideIcon, Menu } from "lucide-react";
import { useEffect, useId, useState } from "react";
import { useCategories } from "../catalog/category-context.tsx";
import { categoryIcons } from "../category-icons.ts";
import { ChatButton } from "../contact/chat-button.tsx";
import { Button } from "../ui/button.tsx";
import {
	Sheet,
	SheetContent,
	SheetDescription,
	SheetTitle,
	SheetTrigger,
} from "../ui/sheet.tsx";

// Above this width the header shows the full navigation row instead.
const DESKTOP_NAV_MIN_WIDTH = 1100;

export function MobileMenu() {
	const [menu, setMenu] = useState(false);
	const menuId = useId();
	const router = useRouter();
	useBlocker({
		disabled: !menu,
		enableBeforeUnload: false,
		shouldBlockFn: ({ action }) => {
			if (action !== "BACK") return false;
			setMenu(false);
			return true;
		},
	});
	useEffect(
		() => router.subscribe("onResolved", () => setMenu(false)),
		[router],
	);
	useEffect(() => {
		if (!menu) return;
		const resize = () => {
			if (window.innerWidth > DESKTOP_NAV_MIN_WIDTH) setMenu(false);
		};
		window.addEventListener("resize", resize);
		return () => window.removeEventListener("resize", resize);
	}, [menu]);
	return (
		<Sheet open={menu} onOpenChange={setMenu}>
			<SheetTrigger asChild>
				<Button
					variant="ghost"
					size="icon"
					className="size-11 min-h-11 items-center justify-center gap-0 bg-transparent p-0 hidden max-[1100px]:inline-flex"
					aria-label="მენიუ"
				>
					<Menu />
				</Button>
			</SheetTrigger>
			<SheetContent
				id={menuId}
				onOpenAutoFocus={(event) => {
					event.preventDefault();
					document
						.getElementById(menuId)
						?.querySelector<HTMLAnchorElement>("nav a")
						?.focus({ preventScroll: true });
				}}
				side="right"
				className="w-full max-w-none gap-0 overflow-y-auto border-border p-0 shadow-[var(--shadow-raised)] max-sm:border-l-0 sm:max-w-[26rem]"
			>
				<div className="border-b border-border/60 px-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-4 pr-16">
					<SheetTitle className="m-0 text-subheading leading-relaxed font-medium">
						აღმოაჩინე შენი რჩეული
					</SheetTitle>
					<SheetDescription className="mt-1 mb-0 text-sm leading-relaxed">
						აირჩიე პროდუქტის კატეგორია
					</SheetDescription>
				</div>
				<MobileNavigation onNavigate={() => setMenu(false)} />
				<div className="mx-5 mt-auto border-t border-border/60 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] [&_p]:mb-2 [&_p]:text-caption [&_p]:text-muted-foreground [&_button]:w-full">
					<p>არჩევაში დაგეხმარებით</p>
					<ChatButton
						variant="outline"
						onClick={() => {
							setMenu(false);
						}}
					>
						მოგვწერე
					</ChatButton>
				</div>
			</SheetContent>
		</Sheet>
	);
}

function MobileNavigation({ onNavigate }: { onNavigate: () => void }) {
	const categories = useCategories();
	return (
		<nav className="mobile-navigation" aria-label="მობილური ნავიგაცია">
			<Link
				to="/products"
				activeOptions={{ exact: true, includeSearch: false }}
				search={{}}
				onClick={onNavigate}
			>
				<MenuItemContent icon={Grid2X2} label="ყველა პროდუქტი" />
			</Link>
			{categories.map((c) => (
				<Link
					key={c.slug}
					to="/categories/$slug"
					params={{ slug: c.slug }}
					onClick={onNavigate}
				>
					<MenuItemContent icon={categoryIcons[c.icon]} label={c.name} />
				</Link>
			))}
		</nav>
	);
}

function MenuItemContent({
	icon: Icon,
	label,
}: {
	icon: LucideIcon;
	label: string;
}) {
	return (
		<>
			<span className="grid size-9 shrink-0 place-items-center rounded-xl bg-muted text-brand">
				<Icon size={19} strokeWidth={1.5} aria-hidden="true" />
			</span>
			<span>{label}</span>
			<ChevronRight
				className="ml-auto shrink-0 text-brand-muted"
				size={16}
				aria-hidden="true"
			/>
		</>
	);
}
