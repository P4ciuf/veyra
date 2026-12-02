/**
 * Tests for the single documentation registry.
 *
 * Both the docs index and the sidebar are generated from this file, so a dead
 * `href` would be duplicated across the site. Each entry is checked against the
 * page file it points to and against the allowed status markers.
 */
import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { docsSections } from "../../../../apps/site/src/content/docs-nav";

/** All registered pages flattened for per-entry checks. */
const pages = docsSections.flatMap((section) => section.pages);

describe("docs navigation registry", () => {
  it("keeps section metadata and page descriptions", () => {
    expect(docsSections.length).toBeGreaterThan(0);
    for (const section of docsSections) {
      expect(section.title.length).toBeGreaterThan(0);
      expect(section.pages.length).toBeGreaterThan(0);
    }
    for (const page of pages) {
      expect(page.href.startsWith("/docs/")).toBe(true);
      expect(page.label.length).toBeGreaterThan(0);
      expect(page.summary.length).toBeGreaterThan(0);
    }
  });

  it("points every entry to an existing documentation page", () => {
    for (const page of pages) {
      const pageFile = new URL(
        `../../../../apps/site/src/app${page.href}/page.tsx`,
        import.meta.url,
      );
      expect(existsSync(pageFile), `${page.href} has no page file`).toBe(true);
    }
  });

  it("uses only documented status markers", () => {
    const statuses = pages.map((page) => page.status).filter((status) => status !== undefined);

    expect(statuses.length).toBeGreaterThan(0);
    for (const status of statuses) {
      expect(["incomplete", "planned"]).toContain(status);
    }
    expect(statuses).toContain("incomplete");
    expect(statuses).toContain("planned");
  });
});
