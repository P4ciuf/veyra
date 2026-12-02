/**
 * Tests for the shared public-site content registry.
 *
 * `siteUrl` is evaluated at import time, so each test resets the module cache
 * and controls `NEXT_PUBLIC_SITE_URL` directly. The other assertions pin that
 * navigation data never links to an unpublished route or invents a domain.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/** Environment variable that overrides the canonical origin. */
const siteUrlKey = "NEXT_PUBLIC_SITE_URL";

/** Value present before the suite started, restored after each test. */
let originalSiteUrl: string | undefined;

beforeEach(() => {
  originalSiteUrl = process.env[siteUrlKey];
  delete process.env[siteUrlKey];
  vi.resetModules();
});

afterEach(() => {
  if (originalSiteUrl === undefined) delete process.env[siteUrlKey];
  else process.env[siteUrlKey] = originalSiteUrl;
  vi.resetModules();
});

describe("site content", () => {
  it("exposes the documented repository, report and submission paths", async () => {
    const site = await import("../../../../apps/site/src/content/site.js");

    expect(site.repositoryUrl).toBe("https://github.com/P4ciuf/veyra");
    expect(site.securityReportUrl).toBe(`${site.repositoryUrl}/security/advisories/new`);
    expect(site.submitBotPath).toBe("/docs/submit-a-bot");
  });

  it("falls back to the documented placeholder origin", async () => {
    const site = await import("../../../../apps/site/src/content/site.js");

    expect(site.siteUrl).toBe("https://veyra.example");
  });

  it("uses NEXT_PUBLIC_SITE_URL when the deployment sets it", async () => {
    process.env[siteUrlKey] = "https://veyra.test";
    vi.resetModules();
    const site = await import("../../../../apps/site/src/content/site.js");

    expect(site.siteUrl).toBe("https://veyra.test");
  });

  it("keeps navigation and footer destinations consistent", async () => {
    const site = await import("../../../../apps/site/src/content/site.js");

    expect(site.primaryNavLinks.map((link) => link.href)).toEqual([
      "/",
      "/features",
      "/support",
      "/docs",
    ]);
    expect(site.footerGroups.map((group) => group.title)).toEqual([
      "Product",
      "Resources",
      "Project",
    ]);

    const links = site.footerGroups.flatMap((group) => group.links);
    expect(links.some((link) => link.href === site.submitBotPath)).toBe(true);
    for (const link of links) {
      if (link.external) expect(link.href.startsWith(site.repositoryUrl)).toBe(true);
      else expect(link.href.startsWith("/")).toBe(true);
      expect(link.label.length).toBeGreaterThan(0);
      expect(link.href).not.toMatch(/\/pricing|\/register|\/ticket|discord\.gg/);
    }
  });
});
