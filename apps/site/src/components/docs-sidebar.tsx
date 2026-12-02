"use client";

import { usePathname } from "next/navigation";
import { docsSections } from "../content/docs-nav";
import { Icon } from "./icon";

/**
 * Documentation navigation rendered once in a collapsible panel for small
 * screens and once as a persistent sidebar from the desktop breakpoint.
 *
 * @returns The docs navigation containers.
 */
export function DocsSidebar() {
  const pathname = usePathname();

  return (
    <>
      <details className="vy-docs-details">
        <summary className="vy-docs-details-summary">
          <Icon name="book" />
          Docs navigation
        </summary>
        <nav aria-label="Documentation menu" className="vy-docs-nav">
          <DocsLinks pathname={pathname} />
        </nav>
      </details>

      <nav aria-label="Documentation" className="vy-docs-sidebar">
        <p className="vy-docs-sidebar-title">Documentation</p>
        <DocsLinks pathname={pathname} />
      </nav>
    </>
  );
}

/**
 * Renders the groups from the single docs registry.
 *
 * @param props - Navigation configuration.
 * @param props.pathname - Active route, used only for `aria-current`.
 * @returns The grouped list of documentation links.
 */
function DocsLinks({ pathname }: { pathname: string | null }) {
  return (
    <>
      {docsSections.map((section) => (
        <div key={section.title} className="vy-docs-group">
          <h2 className="vy-docs-group-title">{section.title}</h2>
          <ul>
            {section.pages.map((page) => (
              <li key={page.href}>
                <a
                  href={page.href}
                  className="vy-docs-link"
                  aria-current={pathname === page.href ? "page" : undefined}
                >
                  {page.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </>
  );
}
