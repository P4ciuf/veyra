import { createPageMetadata } from "../../content/seo";
import { Note } from "../../components/note";
import { docsSections } from "../../content/docs-nav";

/** Canonical title and description for the user-facing docs index. */
export const metadata = createPageMetadata({
  title: "Docs | Veyra",
  description: "User-facing guides for configuring bots and publishing them through Veyra.",
  path: "/docs",
});

/**
 * Docs landing page. The card list is generated from the same registry used by
 * the sidebar, so adding a guide only requires one entry.
 *
 * @returns The documentation index.
 */
export default function DocsIndexPage() {
  return (
    <>
      <h1>Documentation</h1>
      <p>
        Practical guides for using Veyra. These pages cover what you can do with bots and how to
        prepare one for the catalog; they do not describe the platform's internal architecture.
      </p>
      <Note title="Early development">
        Some flows are documented in the repository but not implemented yet. Those pages say so
        explicitly and do not invent steps or interface details.
      </Note>

      {docsSections.map((section) => (
        <section key={section.title}>
          <h2>{section.title}</h2>
          <ul className="vy-docs-index-grid">
            {section.pages.map((page) => (
              <li key={page.href} className="vy-card">
                {page.status ? (
                  <span className="vy-status-label">{page.status} documentation</span>
                ) : null}
                <a href={page.href}>{page.label}</a>
                <p>{page.summary}</p>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <h2>What is not here yet</h2>
      <p>
        There is no published list of bot commands and no live guide for adding a bot to a server.
        Each catalog bot is required to document its own commands in its README, and the planned
        distribution flow is described on the{" "}
        <a href="/docs/add-a-bot">add a bot page</a>.
      </p>
    </>
  );
}
