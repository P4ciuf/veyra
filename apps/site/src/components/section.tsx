import type { ReactNode } from "react";

/** Configuration for a landing-page section. */
export interface SectionProps {
  /** Optional anchor used by in-page links. */
  id?: string;
  /** Short label above the heading. */
  eyebrow?: string;
  /** Section heading, rendered as an h2. */
  title: string;
  /** Optional supporting sentence below the heading. */
  description?: ReactNode;
  /** Section content. */
  children: ReactNode;
}

/**
 * Renders a full-width site section with a centered container and a consistent
 * heading block.
 *
 * @param props - Section configuration.
 * @returns A semantic section element.
 */
export function Section({ id, eyebrow, title, description, children }: SectionProps) {
  return (
    <section id={id} className="vy-section">
      <div className="vy-container">
        <header className="vy-section-header">
          {eyebrow ? <p className="vy-eyebrow">{eyebrow}</p> : null}
          <h2 className="vy-h2">{title}</h2>
          {description ? <p className="vy-section-description">{description}</p> : null}
        </header>
        {children}
      </div>
    </section>
  );
}
