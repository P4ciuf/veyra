import type { ReactNode } from "react";
import { DocsSidebar } from "../../components/docs-sidebar";

/**
 * Layout shared by every page under `/docs`: a collapsible navigation panel on
 * small screens, a persistent sidebar on desktop, and a single reading column.
 * The global navbar and footer come from the root layout.
 *
 * @param props - Render props provided by Next.js.
 * @param props.children - The active documentation page.
 * @returns The docs grid wrapper.
 */
export default function DocsLayout({ children }: { children: ReactNode }) {
  return (
    <div className="vy-container vy-docs-layout">
      <DocsSidebar />
      <article className="vy-docs-article vy-prose">{children}</article>
    </div>
  );
}
