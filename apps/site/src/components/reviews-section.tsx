import { placeholderReviews, reviewsArePlaceholder } from "../content/reviews";
import { Note } from "./note";
import { Section } from "./section";

/** One review card's visible content. */
export interface ReviewCardProps {
  /** Author label supplied by the data source. */
  author: string;
  /** Review text supplied by the data source. */
  quote: string;
}

/**
 * Renders a single review without a star rating: no rating values are present
 * in the repository data.
 *
 * @param props - Review content.
 * @returns A list item containing the quote and its author label.
 */
export function ReviewCard({ author, quote }: ReviewCardProps) {
  return (
    <li className="vy-card vy-review-card">
      <blockquote>{quote}</blockquote>
      <p className="vy-review-author">{author}</p>
    </li>
  );
}

/**
 * Reviews section for the home page. It always discloses that the cards are
 * placeholders while `reviewsArePlaceholder` is true, so no placeholder text
 * can be mistaken for real customer feedback.
 *
 * @returns The reviews section.
 */
export function ReviewsSection() {
  return (
    <Section
      id="reviews"
      eyebrow="Community feedback"
      title="Reviews"
      description="Ratings and comments will appear here once the review feature is available."
    >
      {reviewsArePlaceholder ? (
        <Note title="Placeholder content" variant="warning">
          Veyra has no published review data yet. The cards below are layout placeholders, not real
          quotes, customers or ratings.
        </Note>
      ) : null}
      <ul className="vy-card-grid vy-review-grid">
        {placeholderReviews.map((review) => (
          <ReviewCard key={review.id} author={review.author} quote={review.quote} />
        ))}
      </ul>
    </Section>
  );
}
