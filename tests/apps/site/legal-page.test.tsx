/**
 * Tests for the legal and policies page.
 *
 * The page must point to the documents that actually exist in the repository
 * and keep the unpublished terms and privacy section clearly marked.
 */
// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import LegalPage, { metadata } from "../../../apps/site/src/app/legal/page";
import { repositoryUrl, securityReportUrl } from "../../../apps/site/src/content/site";

afterEach(() => {
  cleanup();
});

describe("Legal page", () => {
  it("links every published policy to its repository source", () => {
    const { container } = render(<LegalPage />);

    expect(screen.getByRole("heading", { name: "Legal and policies", level: 1 })).toBeTruthy();
    for (const name of ["License", "Security", "Community", "Bot publication"]) {
      expect(screen.getByRole("heading", { name })).toBeTruthy();
    }

    expect(container.querySelector(`a[href="${repositoryUrl}/blob/main/LICENSE"]`)).toBeTruthy();
    expect(container.querySelector(`a[href="${securityReportUrl}"]`)).toBeTruthy();
    expect(
      container.querySelector(`a[href="${repositoryUrl}/blob/main/CODE_OF_CONDUCT.md"]`),
    ).toBeTruthy();
    expect(
      container.querySelector(`a[href="${repositoryUrl}/blob/main/CONTRIBUTING.md"]`),
    ).toBeTruthy();
    expect(container.querySelector('a[href="/docs/manifest"]')).toBeTruthy();
    expect(container.querySelector('a[href="/docs/submit-a-bot"]')).toBeTruthy();
  });

  it("keeps unpublished terms and privacy documents as a warning note", () => {
    const { container } = render(<LegalPage />);

    expect(screen.getByText("Placeholder section")).toBeTruthy();
    expect(container.querySelector("aside.vy-note-warning")).toBeTruthy();
    expect(container.querySelector('a[href^="/privacy"]')).toBeNull();
    expect(container.querySelector('a[href^="/terms"]')).toBeNull();
  });

  it("exposes its own canonical route", () => {
    expect(metadata.alternates?.canonical).toBe("/legal");
  });
});
