/**
 * Tests for the shared SEO helpers, sitemap and robots configuration.
 *
 * The site has no published production domain yet, so the configured fallback
 * origin is used; the important contract here is that every public page has
 * its own canonical URL and that removed routes never reappear.
 */
import { describe, expect, it } from "vitest";
import sitemap from "../../../apps/site/src/app/sitemap.js";
import robots from "../../../apps/site/src/app/robots.js";
import { createPageMetadata } from "../../../apps/site/src/content/seo.js";
import { siteUrl } from "../../../apps/site/src/content/site.js";

describe("SEO metadata", () => {
  it("creates distinct canonical and social metadata for each path", () => {
    const features = createPageMetadata({
      title: "Features | Veyra",
      description: "Features description",
      path: "/features",
    });
    const support = createPageMetadata({
      title: "Support | Veyra",
      description: "Support description",
      path: "/support",
    });

    expect(features.title).not.toBe(support.title);
    expect(features.description).not.toBe(support.description);
    expect(features.alternates?.canonical).toBe("/features");
    expect(support.alternates?.canonical).toBe("/support");
    const openGraph = features.openGraph as Record<string, unknown>;
    expect(openGraph.url).toBe(`${siteUrl}/features`);
    expect(openGraph.siteName).toBe("Veyra");
  });

  it("publishes every current route in the sitemap except the retired pricing page", () => {
    const urls = sitemap().map((entry) => entry.url);

    expect(urls).toContain(`${siteUrl}/`);
    expect(urls).toContain(`${siteUrl}/features`);
    expect(urls).toContain(`${siteUrl}/support`);
    expect(urls).toContain(`${siteUrl}/docs/manifest`);
    expect(urls.some((url) => url.includes("/pricing"))).toBe(false);
  });

  it("advertises the sitemap in robots.txt", () => {
    const config = robots();

    expect(config.rules).toEqual([{ userAgent: "*", allow: "/" }]);
    expect(config.sitemap).toBe(`${siteUrl}/sitemap.xml`);
  });
});
