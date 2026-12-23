import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { ChatProvider } from "./contact/contact-context.tsx";
import { SiteFooter } from "./layout/site-footer.tsx";
import { SiteHeader } from "./layout/site-header.tsx";

export function Storefront({ children }: { children: ReactNode }) {
	return (
		<ChatProvider>
			<aside aria-label="მიწოდება">
				<Link to="/delivery" className="announcement">
					უფასო მიწოდება მთელ საქართველოში
				</Link>
			</aside>
			<SiteHeader />
			<main id="main" tabIndex={-1}>
				{children}
			</main>
			<SiteFooter />
		</ChatProvider>
	);
}
