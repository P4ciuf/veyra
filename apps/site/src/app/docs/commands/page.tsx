import { createPageMetadata } from "../../../content/seo";
import { Note } from "../../../components/note";
import { repositoryUrl } from "../../../content/site";

/** Canonical title and description for the incomplete bot-command guide. */
export const metadata = createPageMetadata({
  title: "Commands | Veyra Docs",
  description: "Where bot command documentation comes from and what is still missing.",
  path: "/docs/commands",
});

/**
 * Minimal commands page. The repository has no published command catalog, so
 * this page explains where command information comes from instead of listing
 * commands that do not exist.
 *
 * @returns The commands guide skeleton.
 */
export default function CommandsPage() {
  return (
    <>
      <h1>Commands</h1>

      <Note title="Incomplete reference" variant="warning">
        Veyra does not publish a command catalog yet. No list of live bot commands exists in the
        documentation, so none is shown here.
      </Note>

      <h2>How commands are documented</h2>
      <p>
        The Veyra Bot Standard requires every catalog bot to document all of its real slash and text
        commands in its own README, with descriptions, options, required permissions and examples.
        That README is the authoritative source for a bot's commands; unimplemented commands must not
        be listed.
      </p>

      <h2>The official bot today</h2>
      <p>
        The official bot in this repository is a skeleton: it loads interaction modules, registers
        loaded slash commands globally and dispatches interactions. A fresh checkout contains no
        user-facing command modules, and the documented admin panel and version menu are planned
        features, not shipped commands.
      </p>

      <h2>What to do</h2>
      <ul>
        <li>
          Read the README of the individual bot for its commands and permissions when the catalog is
          available.
        </li>
        <li>
          Check the <a href="/docs">docs index</a> for new guides as the platform is implemented.
        </li>
        <li>
          If a bot's documentation is missing or unclear, use the{" "}
          <a href="/support">support page</a> to report it.
        </li>
      </ul>
      <p>
        The requirement itself is in the{" "}
        <a href={`${repositoryUrl}/blob/main/docs/bot-standard/VBS-SPECIFICATION.md`}>
          Veyra Bot Standard
        </a>
        .
      </p>
    </>
  );
}
