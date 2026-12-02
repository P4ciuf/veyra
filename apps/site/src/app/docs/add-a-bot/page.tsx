import { createPageMetadata } from "../../../content/seo";
import { Note } from "../../../components/note";

/** Canonical title and description for the documented bot-distribution guide. */
export const metadata = createPageMetadata({
  title: "Add a bot to your server | Veyra Docs",
  description: "The documented distribution flow for getting a bot from the Veyra catalog.",
  path: "/docs/add-a-bot",
});

/**
 * Incomplete user guide for getting a bot from Veyra. The repository documents
 * the target flow but no catalog, accounts or distribution wizard exist yet, so
 * no interface or command steps are invented.
 *
 * @returns The add-a-bot guide.
 */
export default function AddABotPage() {
  return (
    <>
      <h1>Add a bot to your server</h1>
      <p>
        Veyra is designed to let you pick an open-source bot, configure it for your server and
        download a ready-to-run package.
      </p>

      <Note title="Incomplete guide" variant="warning">
        The catalog, accounts and distribution flow are not implemented yet. The steps below
        reproduce the target flow described in the project README; they are not instructions for a
        working interface.
      </Note>

      <h2>Before you start</h2>
      <p>
        No list of available bots is published yet. The README describes a catalog with categories,
        versions, requirements, documentation and a license for each bot. Exact prerequisites for a
        chosen bot will be shown during configuration once the flow exists.
      </p>

      <h2>The documented flow</h2>
      <ol>
        <li>Choose a category, then a bot from that category.</li>
        <li>Choose a version. Versions are independent and each has its own manifest snapshot.</li>
        <li>Set the name and description that will be written into the bot's runtime settings.</li>
        <li>
          Fill in the environment variables declared by the bot. Required values must be present
          before a package can be generated.
        </li>
        <li>
          Veyra generates a customized copy of the selected version and produces a download link
          valid for 72 hours.
        </li>
        <li>Use the setup and hosting guide provided with the download.</li>
        <li>After using the bot, you can rate it and leave a comment once reviews are enabled.</li>
      </ol>

      <h2>Your values stay private</h2>
      <p>
        Tokens and API keys are treated as confidential: they are not shown in public embeds, not
        written to logs and not kept after generation unless you explicitly consent. The original
        bot repository is never modified.
      </p>

      <h2>Next steps</h2>
      <p>
        Read <a href="/docs/configure-variables">Configure environment variables</a> for the rules
        behind the configuration form, or <a href="/support">contact support</a> if a documented
        step is unclear.
      </p>
    </>
  );
}
