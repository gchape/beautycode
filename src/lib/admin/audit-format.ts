import type { AuditEntry } from "../../data/audit.ts";

const months = [
	"იანვარი",
	"თებერვალი",
	"მარტი",
	"აპრილი",
	"მაისი",
	"ივნისი",
	"ივლისი",
	"აგვისტო",
	"სექტემბერი",
	"ოქტომბერი",
	"ნოემბერი",
	"დეკემბერი",
];

// Georgia has no daylight saving time: Tbilisi is always UTC+4. Doing the
// arithmetic by hand avoids differences between browsers' locale data.
const tbilisiOffset = 4 * 60 * 60 * 1000;
const local = (time: number) => new Date(time + tbilisiOffset);
const pad = (value: number) => String(value).padStart(2, "0");

/** SQLite "YYYY-MM-DD HH:MM:SS" (UTC) and ISO strings both parse. */
export function parseAuditTime(value: string) {
	const iso = /[zZ]|[+-]\d\d:?\d\d$/.test(value)
		? value
		: `${value.replace(" ", "T")}Z`;
	const time = Date.parse(iso);
	return Number.isNaN(time) ? null : time;
}

const dayKey = (time: number) => {
	const date = local(time);
	return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
};

export function dayLabel(time: number, now = Date.now()) {
	if (dayKey(time) === dayKey(now)) return "დღეს";
	if (dayKey(time) === dayKey(now - 86_400_000)) return "გუშინ";
	const date = local(time);
	const year =
		date.getUTCFullYear() === local(now).getUTCFullYear()
			? ""
			: `, ${date.getUTCFullYear()}`;
	return `${date.getUTCDate()} ${months[date.getUTCMonth()]}${year}`;
}

export const clockTime = (time: number) => {
	const date = local(time);
	return `${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())}`;
};

export interface AuditDay {
	label: string;
	entries: (AuditEntry & { time: number | null })[];
}

/** Newest-first entries grouped into Tbilisi calendar days. */
export function groupAuditByDay(entries: AuditEntry[], now = Date.now()) {
	const days: AuditDay[] = [];
	for (const entry of entries) {
		const time = parseAuditTime(entry.created_at);
		const label = time === null ? "თარიღის გარეშე" : dayLabel(time, now);
		const last = days.at(-1);
		if (last?.label === label) last.entries.push({ ...entry, time });
		else days.push({ label, entries: [{ ...entry, time }] });
	}
	return days;
}

const actionLabels: Record<string, string> = {
	"create:product": "დაემატა პროდუქტი",
	"update:product": "განახლდა პროდუქტი",
	"create:category": "დაემატა კატეგორია",
	"update:category": "განახლდა კატეგორია",
	"backup:database": "შეიქმნა სარეზერვო ასლი",
	"upload:image": "აიტვირთა ფოტო",
};

export const auditActionLabel = (
	entry: Pick<AuditEntry, "action" | "entity">,
) =>
	actionLabels[`${entry.action}:${entry.entity}`] ??
	`${entry.action} · ${entry.entity}`;
