import type { Metadata } from "next";
import { siteUrl } from "./site";

/** Inputs for a single public page's metadata. */
export interface PageSeo {
  /** Unique browser-tab title. */
  title: string;
  /** Unique page description. */
  description: string;
  /** App-relative path used for the canonical URL. */
  path: string;
}

/**
 * Builds consistent per-page SEO metadata from one place. Canonical URLs are
 * resolved against `metadataBase` in the root layout, while social tags use the
 * public origin directly.
 *
 * @param seo - Page-specific title, description and path.
 * @returns Metadata for the page.
 */
export function createPageMetadata({ title, description, path }: PageSeo): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: new URL(path, siteUrl).toString(),
      siteName: "Veyra",
      type: "website",
    },
    twitter: { card: "summary", title, description },
    icons: {
      icon: "./../assets/veyra-logo.png",
    },
  };
}
