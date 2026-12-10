import { createHmac } from "node:crypto";
import { readServerEnvironment } from "./config.ts";

export interface Review {
	id: string;
	text: string;
	/** First name and initial ("ნინო გ."), or null when Facebook hides it. */
	author: string | null;
	/** Formatted on the server ("მარტი 2026") so hydration always matches. */
	date: string;
}

export interface ReviewSummary {
	/** Facebook's overall rating out of 5, when the page shows one. */
	rating: number | null;
	count: number | null;
	reviews: Review[];
}

const FRESH_FOR = 6 * 60 * 60 * 1000;
const RETRY_AFTER = 10 * 60 * 1000;
const TIMEOUT = 3000;
const MAX_REVIEWS = 12;
const MIN_REVIEW_LENGTH = 15;

const monthYear = new Intl.DateTimeFormat("ka-GE", {
	month: "long",
	year: "numeric",
	timeZone: "Asia/Tbilisi",
});

const record = (value: unknown): Record<string, unknown> =>
	value && typeof value === "object" ? (value as Record<string, unknown>) : {};

/** "ნინო გელაშვილი" → "ნინო გ.": enough to feel real, kinder to privacy. */
export function shortName(name: unknown) {
	if (typeof name !== "string" || !name.trim()) return null;
	const [first, ...rest] = name.trim().split(/\s+/);
	const last = rest.at(-1);
	return last ? `${first} ${Array.from(last)[0]}.` : first;
}

/**
 * Graph API page + ratings responses → what the site shows: positive
 * recommendations with real text, newest first.
 */
export function parseReviews(page: unknown, ratings: unknown): ReviewSummary {
	const { overall_star_rating: rating, rating_count: count } = record(page);
	const entries = record(ratings).data;
	const reviews = (Array.isArray(entries) ? entries : [])
		.map(record)
		.filter(
			(entry) =>
				entry.recommendation_type !== "negative" &&
				typeof entry.review_text === "string" &&
				entry.review_text.trim().length >= MIN_REVIEW_LENGTH &&
				typeof entry.created_time === "string" &&
				!Number.isNaN(Date.parse(entry.created_time)),
		)
		.sort(
			(a, b) =>
				Date.parse(b.created_time as string) -
				Date.parse(a.created_time as string),
		)
		.slice(0, MAX_REVIEWS)
		.map((entry, index) => ({
			id: `${entry.created_time}-${index}`,
			text: (entry.review_text as string).trim(),
			author: shortName(record(entry.reviewer).name),
			date: monthYear.format(new Date(entry.created_time as string)),
		}));
	return {
		rating: typeof rating === "number" && rating > 0 ? rating : null,
		count: typeof count === "number" && count > 0 ? count : null,
		reviews,
	};
}

type Environment = ReturnType<typeof readServerEnvironment>;

async function fetchReviews(env: Environment) {
	const token = env.FACEBOOK_PAGE_ACCESS_TOKEN as string;
	const page = encodeURIComponent(env.FACEBOOK_PAGE_ID as string);
	const get = async (path: string, params: Record<string, string>) => {
		const url = new URL(`${env.FACEBOOK_GRAPH_URL.replace(/\/$/, "")}/${path}`);
		for (const [key, value] of Object.entries(params))
			url.searchParams.set(key, value);
		url.searchParams.set("access_token", token);
		if (env.FACEBOOK_APP_SECRET)
			url.searchParams.set(
				"appsecret_proof",
				createHmac("sha256", env.FACEBOOK_APP_SECRET)
					.update(token)
					.digest("hex"),
			);
		const response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT) });
		// Never log the URL: it carries the token.
		if (!response.ok) throw new Error(`Graph API responded ${response.status}`);
		return response.json();
	};
	const [summary, ratings] = await Promise.all([
		get(page, { fields: "overall_star_rating,rating_count" }),
		get(`${page}/ratings`, {
			fields: "created_time,recommendation_type,review_text,reviewer{name}",
			limit: "50",
		}),
	]);
	return parseReviews(summary, ratings);
}

let cache: { value: ReviewSummary | null; expires: number } | undefined;
let refreshing: Promise<ReviewSummary | null> | undefined;

/**
 * Cached Facebook reviews, or null when not configured or unavailable.
 * Stale data is served at once while a refresh runs in the background, so
 * Facebook is never on the page's critical path after the first load.
 */
export function getFacebookReviews(): Promise<ReviewSummary | null> {
	const env = readServerEnvironment();
	if (!env.FACEBOOK_PAGE_ID || !env.FACEBOOK_PAGE_ACCESS_TOKEN)
		return Promise.resolve(null);
	if (cache && cache.expires > Date.now()) return Promise.resolve(cache.value);
	refreshing ??= fetchReviews(env)
		.then(
			(value) => {
				cache = { value, expires: Date.now() + FRESH_FOR };
				return value;
			},
			(error: unknown) => {
				console.warn(
					`Facebook reviews unavailable: ${error instanceof Error ? error.message : error}`,
				);
				// Keep showing what we had; try again later.
				cache = {
					value: cache?.value ?? null,
					expires: Date.now() + RETRY_AFTER,
				};
				return cache.value;
			},
		)
		.finally(() => {
			refreshing = undefined;
		});
	return cache ? Promise.resolve(cache.value) : refreshing;
}
