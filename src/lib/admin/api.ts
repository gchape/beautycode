import { AdminError } from "./errors.ts";

const messages = {
	unauthorized: "ავტორიზაცია საჭიროა",
	conflict: "ჩანაწერი შეიცვალა. გახსენი ხელახლა და გაიმეორე ცვლილება.",
	tooLarge: "მონაცემების ზომა დასაშვებ ზღვარს აღემატება.",
	failed: "ოპერაცია ვერ შესრულდა",
};

function requestInit(data?: unknown): RequestInit {
	const init: RequestInit = { credentials: "same-origin" };
	if (data === undefined) return init;

	if (data instanceof FormData) return { ...init, method: "POST", body: data };

	return {
		...init,
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(data),
	};
}

export async function adminApi<T>(
	path: string,
	data?: unknown,
	signal?: AbortSignal,
): Promise<T> {
	const response = await fetch(`/admin/api/${path}`, {
		...requestInit(data),
		signal,
	});

	if (!response.ok) {
		const body = await response.json().catch(() => null);
		const fallback =
			(
				{
					401: messages.unauthorized,
					409: messages.conflict,
					413: messages.tooLarge,
				} as Record<number, string>
			)[response.status] ?? messages.failed;
		throw new AdminError(
			typeof body?.error === "string" ? body.error : fallback,
			body?.fieldErrors ?? {},
		);
	}
	return response.json();
}
