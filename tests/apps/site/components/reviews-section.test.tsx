/**
 * Tests for the reviews section on the home page.
 *
 * No real review data exists in the repository. These assertions pin that the
 * placeholder disclosure is always visible and that no star rating or invented
 * customer identity is rendered.
 */
// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { ReviewsSection } from "../../../../apps/site/src/components/reviews-section";
import { placeholderReviews } from "../../../../apps/site/src/content/reviews";

afterEach(() => {
  cleanup();
});

describe("ReviewsSection", () => {
  it("discloses that the cards are placeholders", () => {
    render(<ReviewsSection />);

    expect(screen.getByRole("heading", { name: "Reviews" })).toBeTruthy();
    expect(screen.getByText("Placeholder content")).toBeTruthy();
    expect(screen.getByText(/are layout placeholders, not real/i)).toBeTruthy();
  });

  it("renders one card per placeholder entry without ratings", () => {
    const { container } = render(<ReviewsSection />);

    expect(container.querySelectorAll("blockquote").length).toBe(placeholderReviews.length);
    expect(screen.getAllByText("Placeholder — no author published").length).toBe(
      placeholderReviews.length,
    );
    expect(container.textContent).not.toMatch(/★|stars|out of 5/i);
  });
});
