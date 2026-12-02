/**
 * Tests for the placeholder review data.
 *
 * No published reviews exist yet, so the disclosure flag and the explicit
 * placeholder wording are the contract that keeps the UI from presenting
 * invented authors or ratings as real feedback.
 */
import { describe, expect, it } from "vitest";
import {
  placeholderReviews,
  reviewsArePlaceholder,
} from "../../../../apps/site/src/content/reviews";

describe("review source data", () => {
  it("stays explicitly marked as placeholder", () => {
    expect(reviewsArePlaceholder).toBe(true);
    expect(placeholderReviews.length).toBeGreaterThan(0);
  });

  it("uses unique ids and never presents a real author, quote or rating", () => {
    const ids = placeholderReviews.map((review) => review.id);
    expect(new Set(ids).size).toBe(ids.length);

    for (const review of placeholderReviews) {
      expect(review.author).toContain("Placeholder");
      expect(review.quote).toContain("Placeholder");
      expect(review.quote).not.toMatch(/\b\d+(\.\d+)?\s*(stars?|\/\s*5)\b/i);
      expect(review.author).not.toMatch(/@|https?:\/\//);
    }
  });
});
