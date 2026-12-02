/**
 * Testimonial source data.
 *
 * The repository contains no published review data: `Reviews` is only a Prisma
 * model and user reviews are a planned Phase 4 feature in `ROADMAP.md`. The
 * entries below are intentionally labelled placeholders. They are not quotes,
 * not customers and not ratings; replace this file with real data when a review
 * source exists, and update `ReviewsSection` so it no longer renders the notice.
 */

/** A placeholder entry shown while no real review data is available. */
export interface PlaceholderReview {
  /** Stable key for the list item. */
  id: string;
  /** Explicit placeholder label; never a real person. */
  author: string;
  /** Explicit placeholder text; never presented as a user quote. */
  quote: string;
}

/** True while every entry is a placeholder and the disclosure must be shown. */
export const reviewsArePlaceholder = true;

/** Placeholder cards used only to preview the future reviews layout. */
export const placeholderReviews: PlaceholderReview[] = [
  {
    id: "placeholder-rating",
    author: "Placeholder — no author published",
    quote:
      "Placeholder — this space will show a star rating once reviews are enabled for distributed bots.",
  },
  {
    id: "placeholder-comment",
    author: "Placeholder — no author published",
    quote:
      "Placeholder — this space will show a user comment once reviews are enabled for distributed bots.",
  },
];
