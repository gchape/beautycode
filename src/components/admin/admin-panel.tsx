import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { Check, CircleAlert, DatabaseBackup, X } from "lucide-react";
import { Tabs } from "radix-ui";
import { Activity, useCallback, useEffect, useState } from "react";
import type { AdminTab } from "../../lib/admin/admin-search.ts";
import { adminApi } from "../../lib/admin/api.ts";
import { useAdminData } from "../../lib/admin/use-admin-data.ts";
import { useAdminView } from "../../lib/admin/use-admin-view.ts";
import { catalogQueryKey } from "../../lib/catalog-queries.ts";
import { Button } from "../ui/button.tsx";
import { LoadingSpinner } from "../ui/loading-spinner.tsx";
import { AuditLog } from "./audit-log.tsx";
import { CategorySection } from "./category-section.tsx";
import { ProductSection } from "./product-section.tsx";

const tabs = [
	["products", "პროდუქტები"],
	["categories", "კატეგორიები"],
	["audit", "ისტორია"],
] as const;

type Notice = { message: string; error?: boolean };

export function AdminPanel() {
	const client = useQueryClient();
	const router = useRouter();
	const { tab, edit, go } = useAdminView();
	const [editors, setEditors] = useState<Partial<Record<AdminTab, string>>>({});
	// The URL controls the visible tab. Keep the other tab's editor mounted
	// so its uncontrolled inputs and pending photo selection survive a visit.
	if (editors[tab] !== edit) setEditors({ ...editors, [tab]: edit });
	function closeEditor(owner: AdminTab, key: string | undefined) {
		const { pathname, search } = router.state.location;
		if (
			/^\/admin\/?$/.test(pathname) &&
			(search.tab ?? "products") === owner &&
			String(search.edit) === key
		) {
			void go({ tab: owner });
		} else {
			// A save can finish after the user has switched to another tab.
			setEditors((previous) =>
				previous[owner] === key
					? { ...previous, [owner]: undefined }
					: previous,
			);
		}
	}
	const [notice, setNotice] = useState<Notice | null>(null);
	const dismiss = useCallback(() => setNotice(null), []);
	const { products, categories, audit } = useAdminData(tab);
	async function handleSaved(message: string) {
		await Promise.all([
			client.invalidateQueries({ queryKey: ["admin"] }),
			client.invalidateQueries({ queryKey: catalogQueryKey }),
		]);
		await router.invalidate();
		setNotice({ message });
	}
	const error =
		products.error || categories.error || (tab === "audit" && audit.error);
	const ready = products.data && categories.data;
	return (
		<Tabs.Root
			value={tab}
			onValueChange={(value) =>
				go({ tab: value as AdminTab, edit: editors[value as AdminTab] })
			}
			activationMode="manual"
			className="admin-app"
		>
			<div className="site-container admin-bar">
				<Tabs.List className="admin-tabs" aria-label="ადმინისტრირების სექციები">
					{tabs.map(([value, label]) => (
						<Tabs.Trigger key={value} value={value} className="admin-tab">
							{label}
						</Tabs.Trigger>
					))}
				</Tabs.List>
				<BackupButton onNotice={setNotice} />
			</div>
			<main id="main" tabIndex={-1} className="site-container admin-main">
				<h1 className="sr-only">კატალოგის მართვა</h1>
				{error ? (
					<div role="alert" className="admin-empty">
						<CircleAlert
							size={28}
							className="text-destructive"
							aria-hidden="true"
						/>
						<p className="m-0 font-semibold">მონაცემები ვერ ჩაიტვირთა</p>
						<p className="m-0 text-sm text-muted-foreground">{error.message}</p>
						<Button
							size="compact"
							variant="outline"
							className="px-4"
							onClick={() =>
								void client.invalidateQueries({ queryKey: ["admin"] })
							}
						>
							ხელახლა ცდა
						</Button>
					</div>
				) : null}
				{!ready && !error ? (
					<p
						role="status"
						className="admin-empty text-sm text-muted-foreground"
					>
						<LoadingSpinner size={22} />
						კატალოგი იტვირთება…
					</p>
				) : null}
				{ready ? (
					<>
						<Activity mode={tab === "products" ? "visible" : "hidden"}>
							<ProductSection
								open={editors.products}
								onClose={() => closeEditor("products", editors.products)}
								products={products.data ?? []}
								categories={categories.data ?? []}
								onSaved={() => handleSaved("პროდუქტი შენახულია")}
							/>
						</Activity>
						<Activity mode={tab === "categories" ? "visible" : "hidden"}>
							<CategorySection
								open={editors.categories}
								onClose={() => closeEditor("categories", editors.categories)}
								categories={categories.data ?? []}
								products={products.data ?? []}
								onSaved={() => handleSaved("კატეგორია შენახულია")}
							/>
						</Activity>
					</>
				) : null}
				<Tabs.Content value="audit" className="outline-none">
					{!audit.error || audit.data ? (
						<AuditLog
							entries={audit.data ?? []}
							pending={audit.isPending}
							products={products.data ?? []}
							categories={categories.data ?? []}
						/>
					) : null}
				</Tabs.Content>
			</main>
			{notice ? <AdminNotice notice={notice} onDismiss={dismiss} /> : null}
		</Tabs.Root>
	);
}

function BackupButton({
	onNotice,
}: {
	onNotice: (notice: Notice | null) => void;
}) {
	const client = useQueryClient();
	const backup = useMutation({
		mutationFn: () => adminApi("backup", {}),
		onMutate: () => onNotice(null),
		onSuccess: () => {
			onNotice({ message: "სარეზერვო ასლი შენახულია" });
			return client.invalidateQueries({ queryKey: ["admin", "audit"] });
		},
		onError: (error) => onNotice({ message: error.message, error: true }),
	});
	return (
		<Button
			size="compact"
			variant="outline"
			className="px-3 sm:px-4"
			disabled={backup.isPending}
			onClick={() => backup.mutate()}
			aria-label={
				backup.isPending ? "სარეზერვო ასლი იქმნება" : "სარეზერვო ასლი"
			}
		>
			{backup.isPending ? (
				<LoadingSpinner size={16} />
			) : (
				<DatabaseBackup size={16} aria-hidden="true" />
			)}
			<span className="max-sm:hidden" aria-hidden="true">
				{backup.isPending ? "იქმნება…" : "სარეზერვო ასლი"}
			</span>
		</Button>
	);
}

/** Success notices clear themselves; errors stay until dismissed. */
function AdminNotice({
	notice,
	onDismiss,
}: {
	notice: Notice;
	onDismiss: () => void;
}) {
	useEffect(() => {
		if (notice.error) return;
		const timer = setTimeout(onDismiss, 4000);
		return () => clearTimeout(timer);
	}, [notice, onDismiss]);
	return (
		<div
			role={notice.error ? "alert" : "status"}
			className="admin-notice ui-fade-in"
			data-error={notice.error || undefined}
		>
			{notice.error ? (
				<CircleAlert size={18} className="shrink-0" aria-hidden="true" />
			) : (
				<span className="admin-notice-check" aria-hidden="true">
					<Check size={14} strokeWidth={3} />
				</span>
			)}
			<span className="flex-1 leading-relaxed">{notice.message}</span>
			<Button
				variant="ghost"
				size="icon"
				onClick={onDismiss}
				aria-label="შეტყობინების დახურვა"
			>
				<X size={16} aria-hidden="true" />
			</Button>
		</div>
	);
}
