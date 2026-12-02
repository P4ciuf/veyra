import type { MetadataRoute } from "next";
import { siteUrl } from "../content/site";

/**
 * Robots policy for the public site. The sitemap URL uses the configured public
 * origin; no private or API route is advertised.
 *
 * @returns Next.js robots configuration.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/" }],
    host: siteUrl,
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
