import { createPageMetadata } from "../../../content/seo";
import { repositoryUrl } from "../../../content/site";

/** Canonical title and description for the veyra.json manifest guide. */
export const metadata = createPageMetadata({
  title: "The veyra.json manifest | Veyra Docs",
  description: "The fields, categories and licensing rules of the Veyra bot manifest.",
  path: "/docs/manifest",
});

/**
 * Plain-language reference for the `veyra.json` contract. It covers the fields
 * a bot author supplies and omits implementation details of validation.
 *
 * @returns The manifest reference page.
 */
export default function ManifestPage() {
  return (
    <>
      <h1>The veyra.json manifest</h1>
      <p>
        Every submitted version of a bot has a <code>veyra.json</code> file at the root of its own
        branch. It is the single source of truth Veyra uses to list the bot, validate the
        submission, build the configuration form and describe the release. It is a public file, so
        it must never contain credentials.
      </p>
      <p>
        It is not the runtime settings file: <code>global_settings.json</code> holds the settings a
        user can edit after downloading the bot.
      </p>

      <h2>Required fields</h2>
      <table>
        <thead>
          <tr>
            <th>Field</th>
            <th>Meaning</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <code>schemaVersion</code>
            </td>
            <td>Manifest format version; currently exactly <code>"1.0"</code>.</td>
          </tr>
          <tr>
            <td>
              <code>name</code>
            </td>
            <td>Public bot name, 2–60 characters.</td>
          </tr>
          <tr>
            <td>
              <code>description</code>
            </td>
            <td>Short public description, 10–280 characters.</td>
          </tr>
          <tr>
            <td>
              <code>category</code>
            </td>
            <td>One of the ten catalog categories below.</td>
          </tr>
          <tr>
            <td>
              <code>version</code>
            </td>
            <td>Release version in <code>MAJOR.MINOR.PATCH</code> form.</td>
          </tr>
          <tr>
            <td>
              <code>license</code>
            </td>
            <td>SPDX identifier or simple SPDX expression matching the license file.</td>
          </tr>
          <tr>
            <td>
              <code>repository</code>
            </td>
            <td>Public HTTPS URL of the repository dedicated to this bot.</td>
          </tr>
          <tr>
            <td>
              <code>runtime</code>
            </td>
            <td>Language, minimum runtime version and optional requirements.</td>
          </tr>
          <tr>
            <td>
              <code>variables</code>
            </td>
            <td>Environment variables the bot reads; an empty array is valid.</td>
          </tr>
        </tbody>
      </table>
      <p>
        Unknown top-level fields are rejected, so a typo such as <code>licence</code> is reported
        instead of being ignored.
      </p>

      <h2>Categories</h2>
      <p>
        Choose the category that describes the bot's primary purpose. The list is closed; a value
        outside it is rejected.
      </p>
      <ul>
        <li>
          <strong>moderation</strong> — warnings, mutes, bans, automod and audit logs.
        </li>
        <li>
          <strong>utility</strong> — reminders, polls, lookups, converters and scheduling.
        </li>
        <li>
          <strong>music</strong> — audio playback, queues and voice controls.
        </li>
        <li>
          <strong>economy</strong> — currencies, shops, inventories and rewards.
        </li>
        <li>
          <strong>fun</strong> — games, jokes, memes and casual social features.
        </li>
        <li>
          <strong>community</strong> — welcomes, suggestions, events and leveling.
        </li>
        <li>
          <strong>management</strong> — roles, channels, permissions and backups.
        </li>
        <li>
          <strong>security</strong> — raid, spam, phishing and suspicious-account detection.
        </li>
        <li>
          <strong>integration</strong> — bridges to GitHub, Twitch, YouTube, RSS or other services.
        </li>
        <li>
          <strong>other</strong> — only when no specific category fits.
        </li>
      </ul>

      <h2>A minimal manifest</h2>
      <p>This complete example passes the official schema and declares no variables.</p>
      <pre>
        <code>{`{
  "schemaVersion": "1.0",
  "name": "Example Bot",
  "description": "A small example bot used in the documentation.",
  "category": "utility",
  "version": "1.0.0",
  "license": "MIT",
  "repository": "https://github.com/example-org/example-bot",
  "runtime": {
    "language": "typescript",
    "version": "24.0.0"
  },
  "variables": []
}`}</code>
      </pre>

      <h2>Variables and secrets</h2>
      <p>
        The <code>variables</code> array describes every environment variable the bot reads. Names
        are unique and uppercase; a required variable cannot have a default, and a secret variable
        cannot have a default because the manifest is public. See{" "}
        <a href="/docs/configure-variables">Configure environment variables</a> for how values are
        handled during configuration.
      </p>

      <h2>Licensing</h2>
      <p>
        Use an SPDX identifier such as <code>MIT</code> or <code>Apache-2.0</code>, or a simple
        expression such as <code>MIT OR Apache-2.0</code>. The value must match the repository's
        license file. Only OSI-approved open-source licenses are eligible for the public catalog;
        proprietary projects are not.
      </p>

      <h2>Validation</h2>
      <p>
        A submission is checked structurally against the{" "}
        <a href={`${repositoryUrl}/blob/main/schemas/bot-metadata.schema.json`}>official JSON Schema</a>{" "}
        and then against rules the schema cannot express, such as duplicate variable names,
        SPDX identifiers, catalog license policy and credential-like values. An invalid manifest is
        not partially imported into the catalog.
      </p>
      <p>
        The authoritative reference is the{" "}
        <a href={`${repositoryUrl}/blob/main/docs/specifications/bot-metadata.md`}>
          Veyra Bot Metadata Specification
        </a>
        .
      </p>
    </>
  );
}
