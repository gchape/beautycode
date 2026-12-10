import { ArrowUpRight, Quote, Star } from "lucide-react";
import { site } from "../../data/site.ts";
import type { Review, ReviewSummary } from "../../server/facebook-reviews.ts";
import { SectionHeading } from "./section-heading.tsx";

// Not Intl: browsers ship different Georgian locale data than Node, and a
// "4,8" vs "4.8" difference would break hydration.
const ratingLabel = (rating: number) => rating.toFixed(1).replace(".", ",");

/**
 * Real customer words from the Facebook page, for trust. Renders nothing
 * until reviews are configured and available: never placeholder praise.
 */
export function CustomerReviews({
	summary,
}: {
	summary: ReviewSummary | null;
}) {
	if (!summary?.reviews.length) return null;
	return (
		<section
			className="site-container home-section"
			aria-labelledby="reviews-title"
		>
			<SectionHeading
				id="reviews-title"
				eyebrow="შეფასებები"
				title="რას ამბობენ მომხმარებლები"
				action={
					<a
						href={site.facebookReviews}
						target="_blank"
						rel="noopener noreferrer"
						className="action-link inline-flex min-h-11 items-center gap-1.5 border-b border-current text-sm font-semibold hover:text-brand"
					>
						ყველა შეფასება Facebook-ზე
						<ArrowUpRight
							className="action-arrow"
							size={16}
							aria-hidden="true"
						/>
					</a>
				}
			/>
			{summary.rating ? (
				<RatingSummary rating={summary.rating} count={summary.count} />
			) : null}
			<ul className="reviews-track">
				{summary.reviews.map((review) => (
					<li key={review.id} className="reviews-slide">
						<ReviewCard review={review} />
					</li>
				))}
			</ul>
		</section>
	);
}

function RatingSummary({
	rating,
	count,
}: {
	rating: number;
	count: number | null;
}) {
	const label = ratingLabel(rating);
	return (
		<p className="mb-6 flex flex-wrap items-center gap-x-3 gap-y-1">
			<span className="sr-only">Facebook-ის რეიტინგი: {label} / 5.</span>
			<span
				className="text-[2rem] leading-none font-bold tabular-nums"
				aria-hidden="true"
			>
				{label}
			</span>
			<Stars rating={rating} />
			<span className="text-sm text-muted-foreground">
				Facebook-ზე{count ? ` · ${count} შეფასება` : ""}
			</span>
		</p>
	);
}

/** Muted stars with a brand-coloured copy clipped to the rating. */
function Stars({ rating }: { rating: number }) {
	const row = (filled: boolean) =>
		Array.from({ length: 5 }, (_, index) => (
			<Star
				// biome-ignore lint/suspicious/noArrayIndexKey: fixed decorative row
				key={index}
				size={18}
				strokeWidth={1.5}
				fill="currentColor"
				className={filled ? "text-brand" : "text-border"}
			/>
		));
	return (
		<span className="relative inline-flex" aria-hidden="true">
			<span className="inline-flex gap-0.5">{row(false)}</span>
			<span
				className="absolute inset-y-0 left-0 inline-flex gap-0.5 overflow-hidden"
				style={{ width: `${(Math.min(rating, 5) / 5) * 100}%` }}
			>
				{row(true)}
			</span>
		</span>
	);
}

function ReviewCard({ review }: { review: Review }) {
	const author = review.author ?? "Facebook-ის მომხმარებელი";
	return (
		<figure className="review-card">
			<Quote
				size={22}
				className="text-brand-muted"
				fill="currentColor"
				strokeWidth={0}
				aria-hidden="true"
			/>
			<blockquote className="review-text">{review.text}</blockquote>
			<figcaption className="mt-auto flex items-center gap-3 pt-5">
				<span className="review-avatar" aria-hidden="true">
					{Array.from(author)[0]}
				</span>
				<span className="min-w-0">
					<span className="block truncate text-sm font-semibold">{author}</span>
					<span className="block text-caption text-muted-foreground">
						{review.date} · Facebook
					</span>
				</span>
			</figcaption>
		</figure>
	);
}
