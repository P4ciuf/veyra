/**
 * Tests for the `veyra.json` manifest reference.
 *
 * The published example must agree with the documented field list and the
 * closed set of categories, so both are checked against the rendered markup.
 */
// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import ManifestPage, { metadata } from "../../../../apps/site/src/app/docs/manifest/page";
import { repositoryUrl } from "../../../../apps/site/src/content/site";

/** Categories that the reference must present as a closed list. */
const categories = [
  "moderation",
  "utility",
  "music",
  "economy",
  "fun",
  "community",
  "management",
  "security",
  "integration",
  "other",
];

afterEach(() => {
  cleanup();
});

describe("Manifest reference", () => {
  it("lists every required field and the ten closed categories", () => {
    const { container } = render(<ManifestPage />);

    expect(screen.getByRole("heading", { name: "The veyra.json manifest", level: 1 })).toBeTruthy();
    const fieldRows = container.querySelectorAll("tbody tr");
    expect(fieldRows).toHaveLength(9);
    const fieldsText = container.querySelector("table")?.textContent ?? "";
    for (const field of [
      "schemaVersion",
      "name",
      "description",
      "category",
      "version",
      "license",
      "repository",
      "runtime",
      "variables",
    ]) {
      expect(fieldsText).toContain(field);
    }

    const categoryList = screen.getByRole("heading", { name: "Categories" }).nextElementSibling
      ?.nextElementSibling;
    for (const category of categories) {
      expect(categoryList?.textContent).toContain(category);
    }
  });

  it("shows a minimal example that passes the documented field contract", () => {
    const { container } = render(<ManifestPage />);
    const example = container.querySelector("pre code")?.textContent ?? "";
    const parsed = JSON.parse(example) as Record<string, unknown>;

    expect(parsed).toMatchObject({
      schemaVersion: "1.0",
      name: "Example Bot",
      category: "utility",
      version: "1.0.0",
      license: "MIT",
      variables: [],
    });
    expect(Object.keys(parsed)).toHaveLength(9);
    expect(
      container.querySelector(
        `a[href="${repositoryUrl}/blob/main/schemas/bot-metadata.schema.json"]`,
      ),
    ).toBeTruthy();
  });

  it("exposes its own canonical route", () => {
    expect(metadata.alternates?.canonical).toBe("/docs/manifest");
  });
});
