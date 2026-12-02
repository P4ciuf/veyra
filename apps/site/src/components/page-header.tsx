import type { ReactNode } from "react";

/** Configuration for the single page-level heading of a public route. */
export interface PageHeaderProps {
  /** Optional label above the title. */
  eyebrow?: string;
  /** The page's one h1. */
  title: string;
  /** Introductory paragraph or richer content. */
  description: ReactNode;
}

/**
 * Renders the common title block used by every non-home public page.
 *
 * @param props - Header configuration.
 * @returns A header element containing the page title and intro.
 */
export function PageHeader({ eyebrow, title, description }: PageHeaderProps) {
  return (
    <header className="vy-page-header">
      <div className="vy-container">
        {eyebrow ? <p className="vy-eyebrow">{eyebrow}</p> : null}
        <h1 className="vy-h1">{title}</h1>
        <div className="vy-page-description">{description}</div>
      </div>
    </header>
  );
}
