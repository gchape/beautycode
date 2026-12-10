import { DatabaseBackup, History, ImagePlus, Pencil, Plus } from "lucide-react";
import { useMemo } from "react";
import type { AuditEntry } from "../../data/audit.ts";
import type { AdminProduct, Category } from "../../data/catalog.ts";
import { categoryEditKey } from "../../lib/admin/admin-search.ts";
import {
	auditActionLabel,
	clockTime,
	groupAuditByDay,
} from "../../lib/admin/audit-format.ts";
import { useAdminView } from "../../lib/admin/use-admin-view.ts";
import { LoadingSpinner } from "../ui/loading-spinner.tsx";

const icons = {
	create: Plus,
	update: Pencil,
	backup: DatabaseBackup,
	upload: ImagePlus,
};

export function AuditLog({
	entries,
	pending,
	products,
	categories,
}: {
	entries: AuditEntry[];
	pending: boolean;
	products: AdminProduct[];
	categories: Category[];
}) {
	const { go } = useAdminView();
	const days = useMemo(() => groupAuditByDay(entries), [entries]);
	const productNames = useMemo(
		() => new Map(products.map(({ id, name }) => [String(id), name])),
		[products],
	);
	const categoryNames = useMemo(
		() => new Map(categories.map(({ slug, name }) => [slug, name])),
		[categories],
	);
	/** Readable name plus where clicking it should go, if anywhere. */
	function subject(entry: AuditEntry) {
		if (entry.entity === "product") {
			const name = productNames.get(entry.entity_id);
			return {
				name: name ?? `პროდუქტი #${entry.entity_id}`,
				open: name ? () => go({ edit: Number(entry.entity_id) }) : undefined,
			};
		}
		if (entry.entity === "category") {
			const name = categoryNames.get(entry.entity_id);
			return {
				name: name ?? entry.entity_id,
				open: name
					? () =>
							go({ tab: "categories", edit: categoryEditKey(entry.entity_id) })
					: undefined,
			};
		}
		return { name: entry.entity_id.split("/").at(-1) ?? entry.entity_id };
	}
	return (
		<>
			<div className="admin-section-head">
				<div>
					<h2 className="admin-title">ისტორია</h2>
				</div>
			</div>
			{pending ? (
				<p role="status" className="admin-empty text-sm text-muted-foreground">
					<LoadingSpinner size={22} />
					ისტორია იტვირთება…
				</p>
			) : days.length === 0 ? (
				<div className="admin-empty">
					<History
						size={26}
						className="text-muted-foreground"
						aria-hidden="true"
					/>
					<p className="m-0 font-semibold">ცვლილებები ჯერ არ არის</p>
				</div>
			) : (
				<div className="grid gap-6">
					{days.map((day) => (
						<section key={day.label} aria-label={day.label}>
							<h3 className="admin-day">{day.label}</h3>
							<ol className="admin-timeline">
								{day.entries.map((entry) => {
									const Icon =
										icons[entry.action as keyof typeof icons] ?? History;
									const { name, open } = subject(entry);
									return (
										<li key={entry.id} className="admin-event">
											<span
												className="admin-event-icon"
												data-action={entry.action}
											>
												<Icon size={15} aria-hidden="true" />
											</span>
											<span className="min-w-0 flex-1">
												<span className="block text-sm text-muted-foreground">
													{auditActionLabel(entry)}
												</span>
												{open ? (
													<button
														type="button"
														className="admin-event-link"
														onClick={open}
													>
														{name}
													</button>
												) : (
													<span className="block font-semibold break-all">
														{name}
													</span>
												)}
											</span>
											<span className="admin-event-meta shrink-0 text-right text-caption text-muted-foreground">
												{entry.time === null ? null : (
													<time dateTime={new Date(entry.time).toISOString()}>
														{clockTime(entry.time)}
													</time>
												)}
												<span className="block">{entry.username}</span>
											</span>
										</li>
									);
								})}
							</ol>
						</section>
					))}
				</div>
			)}
		</>
	);
}
