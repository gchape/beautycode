import { finalPrice, money, type PublicProduct } from "../data/catalog.ts";
import { comparisonValue, epilatorComparisonFields } from "./epilator-specs.ts";

/** A priority where exactly one product comes out ahead. */
interface Advantage {
	key: string;
	/** How a shopper names it: "მეტი სიმძლავრე". */
	priority: string;
	/** Index of the winning product. */
	winner: number;
	/** The winner's evidence: "სიმძლავრის 9 დონე". */
	reason: string;
}

/** One spec on which the products differ, with every product's value. */
export interface ComparisonRow {
	key: string;
	label: string;
	/** Per product: its values, or none when its feature list is silent. */
	values: string[][];
	winner: number;
}

export interface EpilatorComparison {
	advantages: Advantage[];
	rows: ComparisonRow[];
	/** Specs every product has at the same level ("1 მილიონი იმპულსი"). */
	shared: string[];
}

type ComparisonField = (typeof epilatorComparisonFields)[number];
type Rule = ComparisonField["rule"];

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

/**
 * A feature as a table value. The row label already names the spec, so
 * "სიმძლავრის 9 დონე" becomes "9 დონე", and "HR — ეპილაციის რეჟიმი" becomes
 * "ეპილაციის": the code means nothing to a shopper.
 */
function cellValue(line: string, { pattern, rule }: ComparisonField) {
	const value = line.split(" — ").at(-1) ?? line;
	if (rule === "present") return value;
	const words = value.split(" ").filter((word) => !pattern.test(word));
	return words.length ? words.join(" ") : value;
}

const describe = (value: string, rule: Rule) =>
	rule === "count"
		? `${lines(value).length} რეჟიმი`
		: value.replace(/\n/g, ", ");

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
 * what they all share.
 */
export function compareEpilators(
	products: readonly PublicProduct[],
): EpilatorComparison {
	const advantages: Advantage[] = [];
	const rows: ComparisonRow[] = [];
	const shared: string[] = [];
	if (products.length < 2) return { advantages, rows, shared };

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
			rows.push({
				key: field.key,
				label: field.label,
				values: values.map((value) =>
					lines(value).map((line) => cellValue(line, field)),
				),
				winner,
			});
		} else if (
			values.every(Boolean) &&
			scores.every((value) => value === scores[0])
		) {
			// Same level everywhere: name it once, in its shortest wording. Without
			// a number to match, different wordings may promise different things
			// ("freezing" and "cooling"), so only the general name is safe.
			const [first] = values;
			shared.push(
				field.rule === "present" && values.some((value) => value !== first)
					? field.label
					: values.reduce((shortest, value) =>
							value.length < shortest.length ? value : shortest,
						),
			);
		}
	}
	return { advantages, rows, shared };
}
