import { Link, useBlocker, useRouter } from "@tanstack/react-router";
import { ChevronRight, Grid2X2, type LucideIcon, Menu } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useCategories } from "../catalog/category-context.tsx";
import { categoryIcons } from "../category-icons.ts";
import { ChatButton } from "../contact/chat-button.tsx";
import { Button } from "../ui/button.tsx";
import { Sheet } from "../ui/sheet.tsx";

// From this width the header shows the full navigation row (layout.css).
const desktopNavigation = "(min-width: 1240px)";

export function MobileMenu() {
	const [open, setOpen] = useState(false);
	const close = useCallback(() => setOpen(false), []);
	useCloseOnBack(open, close);
	useCloseOnDesktop(open, close);
	return (
		<>
			<Button
				variant="ghost"
				size="icon"
				className="min-[1240px]:hidden"
				aria-label="მენიუ"
				aria-haspopup="dialog"
				aria-expanded={open}
				onClick={() => setOpen(true)}
			>
				<Menu aria-hidden="true" />
			</Button>
			<Sheet
				open={open}
				onClose={close}
				side="right"
				title="აღმოაჩინე შენი რჩეული"
				description="აირჩიე პროდუქტის კატეგორია"
				footer={
					<>
						<p className="mb-2 text-caption text-muted-foreground">
							არჩევაში დაგეხმარებით
						</p>
						<ChatButton variant="outline" className="w-full" onClick={close}>
							მოგვწერე
						</ChatButton>
					</>
				}
			>
				<MobileNavigation onNavigate={close} />
			</Sheet>
		</>
	);
}

/** Browser Back closes the menu first; any finished navigation does too. */
function useCloseOnBack(open: boolean, close: () => void) {
	const router = useRouter();
	useBlocker({
		disabled: !open,
		enableBeforeUnload: false,
		shouldBlockFn: ({ action }) => {
			if (action !== "BACK") return false;
			close();
			return true;
		},
	});
	useEffect(() => router.subscribe("onResolved", close), [router, close]);
}

function useCloseOnDesktop(open: boolean, close: () => void) {
	useEffect(() => {
		if (!open) return;
		const query = window.matchMedia(desktopNavigation);
		query.addEventListener("change", close);
		return () => query.removeEventListener("change", close);
	}, [open, close]);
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
			{categories.map(({ slug, name, icon }) => (
				<Link
					key={slug}
					to="/categories/$slug"
					params={{ slug }}
					onClick={onNavigate}
				>
					<MenuItemContent icon={categoryIcons[icon]} label={name} />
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
			<Icon
				size={20}
				strokeWidth={1.5}
				className="shrink-0 text-brand"
				aria-hidden="true"
			/>
			<span>{label}</span>
			<ChevronRight
				className="ml-auto shrink-0 text-brand-muted"
				size={16}
				aria-hidden="true"
			/>
		</>
	);
}
