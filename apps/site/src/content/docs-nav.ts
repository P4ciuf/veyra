/**
 * Single registry for the Docs category.
 *
 * Both the docs index and the sidebar read this file, so a new guide only needs
 * one entry here. The summaries describe what each page actually covers; pages
 * whose source documentation is not available are marked as incomplete instead
 * of being filled with invented steps.
 */

/** Status marker for guides that cannot yet be complete. */
export type DocsPageStatus = "incomplete" | "planned";

/** A link to one documentation page. */
export interface DocsPageLink {
  /** App-relative route under `/docs`. */
  href: string;
  /** Page title used in navigation and cards. */
  label: string;
  /** One-sentence description of the page's real content. */
  summary: string;
  /** Set when the documented source material is missing or not implemented. */
  status?: DocsPageStatus;
}

/** A named group of documentation pages. */
export interface DocsSection {
  /** Group heading shown in the sidebar and index. */
  title: string;
  /** Pages belonging to the group, in reading order. */
  pages: DocsPageLink[];
}

/** All documentation sections in their intended reading order. */
export const docsSections: DocsSection[] = [
  {
    title: "Use Veyra",
    pages: [
      {
        href: "/docs/add-a-bot",
        label: "Add a bot to your server",
        summary: "The documented distribution flow and its current availability.",
        status: "incomplete",
      },
      {
        href: "/docs/configure-variables",
        label: "Configure environment variables",
        summary: "Required, optional and secret values during configuration.",
      },
    ],
  },
  {
    title: "Publish a bot",
    pages: [
      {
        href: "/docs/submit-a-bot",
        label: "Submit your bot",
        summary: "Eligibility, repository preparation, review states and checklist.",
        status: "planned",
      },
      {
        href: "/docs/manifest",
        label: "The veyra.json manifest",
        summary: "The fields and categories that describe a catalog bot.",
      },
    ],
  },
  {
    title: "Reference",
    pages: [
      {
        href: "/docs/commands",
        label: "Commands",
        summary: "Where command documentation comes from and what is missing.",
        status: "incomplete",
      },
    ],
  },
];
