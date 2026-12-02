/**
 * Tests for the shared inline `Note` component.
 *
 * The status must be conveyed by a visible title and icon as well as by the
 * variant class, because color alone is not a sufficient signal.
 */
// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { Note } from "../../../../apps/site/src/components/note";

afterEach(() => {
  cleanup();
});

describe("Note", () => {
  it("defaults to the info variant with title, body and matching icon", () => {
    const { container } = render(<Note title="Incomplete guide">Body text</Note>);
    const note = screen.getByRole("complementary");

    expect(note.className).toContain("vy-note-info");
    expect(screen.getByText("Incomplete guide").className).toBe("vy-note-title");
    expect(container.querySelector(".vy-note-body")?.textContent).toBe("Body text");
    expect(container.querySelector(".vy-note-icon")).toBeTruthy();
    expect(container.querySelector(".vy-note-icon")?.querySelector("circle")).toBeTruthy();
  });

  it("uses the warning variant and a different icon when requested", () => {
    const { container } = render(
      <Note title="Placeholder section" variant="warning">
        No document exists yet.
      </Note>,
    );

    expect(screen.getByRole("complementary").className).toContain("vy-note-warning");
    expect(screen.getByText("Placeholder section")).toBeTruthy();
    expect(container.querySelector(".vy-note-icon")?.querySelector("circle")).toBeNull();
    expect(
      container.querySelector(".vy-note-icon")?.querySelectorAll("path").length,
    ).toBeGreaterThan(0);
  });
});
