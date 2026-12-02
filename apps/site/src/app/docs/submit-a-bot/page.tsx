import { createPageMetadata } from "../../../content/seo";
import { Note } from "../../../components/note";
import { repositoryUrl } from "../../../content/site";

/** Canonical title and description for the catalog submission guide. */
export const metadata = createPageMetadata({
  title: "Submit your bot | Veyra Docs",
  description: "Eligibility, repository preparation and review states for catalog submissions.",
  path: "/docs/submit-a-bot",
});

/**
 * User-facing guide condensed from `docs/ADDING_BOTS.md`. It keeps the
 * documented requirements and review flow without exposing repository internals.
 *
 * @returns The submission guide.
 */
export default function SubmitABotPage() {
  return (
    <>
      <h1>Submit your bot</h1>
      <p>
        Catalog submissions are made through the official Veyra website. They are never submitted
        through a GitHub pull request.
      </p>

      <Note title="Planned submission system" variant="warning">
        The submission form and staff panel are Phase 7 goals. This page describes the requirements
        and review flow documented for that system; the form is not available yet.
      </Note>

      <h2>1. Check eligibility</h2>
      <ul>
        <li>The bot is open source and you own it or have permission to submit it.</li>
        <li>
          It has its own public GitHub repository containing one bot only, with one branch per
          version.
        </li>
        <li>
          Each version branch has a valid <code>veyra.json</code> at its root.
        </li>
        <li>The bot works, is documented, and complies with the Veyra Bot Standard.</li>
        <li>Its license is OSI-approved and permits redistribution, and its dependencies are compatible.</li>
        <li>It complies with Discord's terms and developer policies.</li>
      </ul>

      <h2>2. Prepare the repository</h2>
      <p>
        On the version branch you are submitting, include a README that describes the real features,
        commands, setup, environment variables and troubleshooting. Add a license file, document
        dependencies and runtime requirements, and provide an <code>.env.example</code> with safe
        placeholders. The root of every version branch must contain:
      </p>
      <ul>
        <li>
          <code>veyra.json</code> — catalog metadata
        </li>
        <li>
          <code>global_settings.json</code> — user-editable runtime settings
        </li>
        <li>
          <code>.env.example</code>, <code>README.md</code>, <code>LICENSE</code> and a working{" "}
          <code>Dockerfile</code>
        </li>
      </ul>
      <p>
        Never commit real tokens, passwords or keys, even in an example value. Do not publish{" "}
        <code>.env</code>.
      </p>

      <h2>3. Start the proposal</h2>
      <p>
        The planned form asks for information that is checked against the manifest: bot name,
        description, category, the public repository URL, your Discord username, GitHub profile and
        an optional portfolio link. A new release is submitted as a new branch of the same
        repository, not as an edit to a published branch.
      </p>
      <p>
        The manifest's <code>variables</code> list must match the README and{" "}
        <code>.env.example</code>, and its <code>license</code> must match the license file. See{" "}
        <a href="/docs/manifest">the manifest reference</a> for the fields.
      </p>

      <h2>4. Wait for review</h2>
      <p>A proposal can be in one of three states:</p>
      <ul>
        <li>
          <strong>Pending</strong> — waiting for review.
        </li>
        <li>
          <strong>Approved</strong> — the proposal can proceed to the next stage.
        </li>
        <li>
          <strong>Rejected</strong> — it will not proceed as submitted; read any feedback before
          applying again.
        </li>
      </ul>
      <p>Approval of the proposal does not mean the bot has been published.</p>

      <h2>5. Provide the final source</h2>
      <p>
        After approval, follow the instructions on the website and supply the public repository URL
        and the branch for each version. A new release uses a new branch in the same repository.
        Previously published branches are not edited in place.
      </p>

      <h2>6. Technical and security review</h2>
      <p>Before publication, the team checks that:</p>
      <ul>
        <li>the source on each submitted branch is available, complete and buildable;</li>
        <li>
          <code>veyra.json</code> parses, validates against the official JSON Schema and passes
          semantic checks such as unique variable names and SPDX identifiers;
        </li>
        <li>the manifest agrees with the README, license and environment template;</li>
        <li>no credentials or unsafe behavior are present.</li>
      </ul>
      <p>
        Corrections may be requested. Publication happens only after the required checks pass.
      </p>

      <h2>Checklist</h2>
      <ul>
        <li>I have the right to submit this open-source bot.</li>
        <li>The repository is public and dedicated to this bot only.</li>
        <li>Each version has its own branch with a matching manifest version.</li>
        <li>Variables, license and documentation agree with the manifest.</li>
        <li>No real secrets appear in the repository or the manifest defaults.</li>
        <li>The bot works and its setup is documented.</li>
      </ul>

      <h2>Need help?</h2>
      <p>
        Use the <a href="/support">support page</a> for questions, or read the{" "}
        <a href={`${repositoryUrl}/blob/main/docs/ADDING_BOTS.md`}>full submission guide</a>.
      </p>
    </>
  );
}
