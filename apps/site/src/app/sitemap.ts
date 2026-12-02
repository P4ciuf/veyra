import type { MetadataRoute } from "next";
import { docsSections } from "../content/docs-nav";
import { siteUrl } from "../content/site";

/** Public paths in the sitemap; the retired `/pricing` route is not included. */
const publicPaths = [
  "/",
  "/features",
  "/support",
  "/legal",
  "/docs",
  ...docsSections.flatMap((section) => section.pages.map((page) => page.href)),
];

/**
 * Builds the sitemap from the same registries that drive navigation, so removed
 * pages cannot be left behind. No modification dates are invented.
 *
 * @returns Next.js sitemap entries.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return publicPaths.map((path) => ({ url: new URL(path, siteUrl).toString() }));
}
