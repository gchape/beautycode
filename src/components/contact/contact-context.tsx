import {
	createContext,
	type ReactNode,
	use,
	useCallback,
	useRef,
	useState,
} from "react";
import type { PublicProduct } from "../../data/catalog.ts";
import { site } from "../../data/site.ts";
import { useChatLauncher } from "../../lib/crisp-chat.ts";
import { Button } from "../ui/button.tsx";

type OpenChat = (product?: PublicProduct) => void;
/** Which launch is in flight: a product slug, "general", or nothing. */
type PendingChat = string | null;

// Split so the many buttons that only open chat do not re-render while it connects.
const OpenChatContext = createContext<OpenChat>(() => {});
const PendingChatContext = createContext<PendingChat>(null);

export const useOpenChat = () => use(OpenChatContext);
export const useChatPending = () => use(PendingChatContext);

export function ChatProvider({ children }: { children: ReactNode }) {
	const [failed, setFailed] = useState(false);
	const [pending, setPending] = useState<PendingChat>(null);
	const connecting = useRef(false);
	const onError = useCallback(() => setFailed(true), []);
	const launch = useChatLauncher(onError);
	const openChat = useCallback<OpenChat>(
		(product) => {
			if (connecting.current) return;
			connecting.current = true;
			setFailed(false);
			setPending(product?.slug ?? "general");
			void launch(product).finally(() => {
				connecting.current = false;
				setPending(null);
			});
		},
		[launch],
	);
	return (
		<OpenChatContext value={openChat}>
			<PendingChatContext value={pending}>{children}</PendingChatContext>
			<div role="status" className="sr-only">
				{pending ? "ჩატს ვუკავშირდებით…" : ""}
			</div>
			{failed ? <ChatErrorAlert onDismiss={() => setFailed(false)} /> : null}
		</OpenChatContext>
	);
}

function ChatErrorAlert({ onDismiss }: { onDismiss: () => void }) {
	return (
		<div
			role="alert"
			className="ui-fade-in fixed bottom-4 left-4 z-2147483647 w-[calc(100%-32px)] max-w-sm rounded-2xl border border-border bg-background p-5 shadow-[var(--shadow-raised)]"
		>
			<p className="mb-3 text-sm">
				ჩატი ვერ ჩაიტვირთა. განაახლე გვერდი ან დაგვირეკე.
			</p>
			<div className="flex flex-wrap items-center justify-between gap-3 text-sm">
				<a
					className="font-semibold underline underline-offset-4"
					href={`tel:${site.phone.e164}`}
				>
					{site.phone.display}
				</a>
				<Button variant="ghost" size="compact" onClick={onDismiss}>
					დახურვა
				</Button>
			</div>
		</div>
	);
}
