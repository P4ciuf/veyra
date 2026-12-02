/**
 * Public-facing site information shared by the navbar and footer.
 *
 * Every value here is grounded in the repository documentation: the repository
 * URL comes from `README.md`, the private vulnerability form from `SECURITY.md`,
 * and the remaining links point to routes built in this app. No official domain
 * or Discord invite is published in the docs, so none is invented here.
 */

/** A navigation destination rendered as a real anchor element. */
export interface NavLink {
  /** Absolute URL for external targets, or an app-relative path. */
  href: string;
  /** Visible, descriptive label. */
  label: string;
  /** Marks a target outside this site so it can be labelled for assistive tech. */
  external?: boolean;
}

/** A named group of footer links. */
export interface FooterGroup {
  /** Heading for the group. */
  title: string;
  /** Links shown under the heading. */
  links: NavLink[];
}

/** Canonical GitHub repository URL used for code, issues and policies. */
export const repositoryUrl = "https://github.com/P4ciuf/veyra";

/** Public path of the documented bot submission guide. */
export const submitBotPath = "/docs/submit-a-bot";

/**
 * Origin used for canonical URLs, Open Graph and sitemap entries.
 * `NEXT_PUBLIC_SITE_URL` must be set in production; the fallback is the
 * placeholder domain used in the project documentation, never a live claim.
 */
export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://veyra.example";

/** Private vulnerability reporting URL documented in `SECURITY.md`. */
export const securityReportUrl = `${repositoryUrl}/security/advisories/new`;

/** Primary top-level navigation, reused by the navbar and the mobile drawer. */
export const primaryNavLinks: NavLink[] = [
  { href: "/", label: "Home" },
  { href: "/features", label: "Features" },
  { href: "/support", label: "Support" },
  { href: "/docs", label: "Docs" },
];

/** Footer link groups. External links are kept in one place for easy review. */
export const footerGroups: FooterGroup[] = [
  {
    title: "Product",
    links: [
      { href: "/", label: "Home" },
      { href: "/features", label: "Features" },
      { href: "/docs", label: "Documentation" },
    ],
  },
  {
    title: "Resources",
    links: [
      { href: "/docs/submit-a-bot", label: "Submit a bot" },
      { href: "/docs/configure-variables", label: "Configure variables" },
      { href: "/support", label: "Support" },
      { href: `${repositoryUrl}/blob/main/ROADMAP.md`, label: "Roadmap", external: true },
    ],
  },
  {
    title: "Project",
    links: [
      { href: "/legal", label: "Legal and policies" },
      { href: `${repositoryUrl}/blob/main/SECURITY.md`, label: "Security policy", external: true },
      { href: `${repositoryUrl}/blob/main/LICENSE`, label: "Apache-2.0 license", external: true },
      { href: repositoryUrl, label: "Source on GitHub", external: true },
    ],
  },
];
