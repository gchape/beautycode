import { finalPrice, money, type PublicProduct } from "../data/catalog.ts";
import {
	comparisonValue,
	epilatorComparisonFields,
} from "./product-highlights.ts";

/** A priority where exactly one product comes out ahead. */
export interface Advantage {
	key: string;
	/** How a shopper names it: "მეტი სიმძლავრე". */
	priority: string;
	/** Index of the winning product. */
	winner: number;
	/** The winner's evidence: "სიმძლავრის 9 დონე". */
	reason: string;
}

export interface EpilatorComparison {
	advantages: Advantage[];
	/** Specs every product has at the same level ("1 მილიონი იმპულსი"). */
	shared: string[];
}

type Rule = (typeof epilatorComparisonFields)[number]["rule"];

const firstNumber = (value: string) => {
	const match = /\d+(?:[.,]\d+)?/.exec(value);
	return match ? Number(match[0].replace(",", ".")) : Number.NEGATIVE_INFINITY;
};

const lines = (value: string) => value.split("\n").filter(Boolean);

function score(value: string, rule: Rule) {
	if (!value) return Number.NEGATIVE_INFINITY;
	if (rule === "present") return 1;
	if (rule === "count") return lines(value).length;
	return firstNumber(value);
}

/** "HR — ეპილაციის რეჟიმი" lines become "3 რეჟიმი: HR, SC, RA". */
function describe(value: string, rule: Rule) {
	if (rule !== "count") return value.replace(/\n/g, ", ");
	const entries = lines(value);
	const codes = entries.map((entry) => entry.split(" — ")[0].trim());
	const short = codes.every((code) => code.length <= 4 && code !== "");
	return `${entries.length} რეჟიმი: ${(short ? codes : entries).join(", ")}`;
}

/** Index of the single best score, or -1 on a tie or when nobody has it. */
function soleWinner(scores: number[], lowerIsBetter = false) {
	const best = lowerIsBetter ? Math.min(...scores) : Math.max(...scores);
	if (!Number.isFinite(best)) return -1;
	const winners = scores.flatMap((value, index) =>
		value === best ? [index] : [],
	);
	return winners.length === 1 ? winners[0] : -1;
}

/**
 * Turn feature lists into answers: which epilator wins on each priority, and
 * what they all share. Data-driven, so edits in the admin flow through.
 */
export function compareEpilators(
	products: readonly PublicProduct[],
): EpilatorComparison {
	const advantages: Advantage[] = [];
	const shared: string[] = [];
	if (products.length < 2) return { advantages, shared };

	const prices = products.map(finalPrice);
	const cheapest = soleWinner(prices, true);
	if (cheapest !== -1) {
		const nextPrice = Math.min(
			...prices.filter((_, index) => index !== cheapest),
		);
		advantages.push({
			key: "price",
			priority: "დაბალი ფასი",
			winner: cheapest,
			// Non-breaking space and hyphen keep "300 ₾-ით" on one line.
			reason: `${money(nextPrice - prices[cheapest]).replace(/ /g, "\u00a0")}\u2011ით იაფია`,
		});
	}

	for (const field of epilatorComparisonFields) {
		const values = products.map((product) =>
			comparisonValue(product, field.pattern),
		);
		const scores = values.map((value) => score(value, field.rule));
		const winner = soleWinner(scores);
		if (winner !== -1) {
			advantages.push({
				key: field.key,
				priority: field.priority,
				winner,
				reason: describe(values[winner], field.rule),
			});
		} else if (
			values.every(Boolean) &&
			scores.every((value) => value === scores[0])
		) {
			// Same level everywhere: name it once, in its shortest wording.
			shared.push(
				values.reduce((shortest, value) =>
					value.length < shortest.length ? value : shortest,
				),
			);
		}
	}
	return { advantages, shared };
}
