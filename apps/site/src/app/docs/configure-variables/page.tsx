import { createPageMetadata } from "../../../content/seo";
import { Note } from "../../../components/note";

/** Canonical title and description for the bot-variable configuration guide. */
export const metadata = createPageMetadata({
  title: "Configure environment variables | Veyra Docs",
  description: "How required, optional and secret variables are handled when a bot is configured.",
  path: "/docs/configure-variables",
});

/**
 * User-facing explanation of the variable rules in the bot metadata
 * specification. It describes behavior, not the code that implements it.
 *
 * @returns The environment-variable guide.
 */
export default function ConfigureVariablesPage() {
  return (
    <>
      <h1>Configure environment variables</h1>
      <p>
        Bots declare the environment variables they read in their <code>veyra.json</code> manifest.
        The planned distribution form is built from that list, so the fields you see come from the
        bot author's declaration.
      </p>

      <Note title="Planned configuration form">
        The rules below are part of the manifest contract. The form that applies them is a Phase 2
        goal and is not available yet.
      </Note>

      <h2>The four kinds of values</h2>
      <table>
        <thead>
          <tr>
            <th>Declaration</th>
            <th>What happens during configuration</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <code>required: true</code>
            </td>
            <td>You must enter a value; the package is not generated while it is missing or empty.</td>
          </tr>
          <tr>
            <td>
              <code>required: false</code> with a default
            </td>
            <td>The default is pre-filled. Leave the field empty to use it, or enter your own value.</td>
          </tr>
          <tr>
            <td>
              <code>required: false</code> without a default
            </td>
            <td>The variable is optional. If you leave it empty, it is left out of the generated file.</td>
          </tr>
          <tr>
            <td>
              <code>secret: true</code>
            </td>
            <td>The value is masked and handled as sensitive. It is not displayed or logged.</td>
          </tr>
        </tbody>
      </table>

      <h2>Rules worth knowing</h2>
      <ul>
        <li>Names use uppercase letters, digits and underscores, and start with a letter.</li>
        <li>Each variable is declared once; duplicate names are rejected.</li>
        <li>A required variable cannot have a default, and a secret variable cannot have a default.</li>
        <li>Defaults are public because the manifest lives in a public repository.</li>
        <li>
          Variables that are not declared by the bot cannot be added through the configuration form.
        </li>
        <li>Your values are written only into the generated package, never into the catalog.</li>
      </ul>

      <h2>Example declaration</h2>
      <p>
        This example from the metadata specification shows a required secret, an optional value with
        a default and an optional value without one. It contains no real credentials.
      </p>
      <pre>
        <code>{`{
  "variables": [
    {
      "name": "API_KEY",
      "description": "API key for the external service.",
      "required": true,
      "secret": true
    },
    {
      "name": "CACHE_TTL",
      "description": "Cache lifetime in seconds.",
      "required": false,
      "secret": false,
      "default": "300"
    },
    {
      "name": "WEBHOOK_URL",
      "description": "Optional webhook that receives status events.",
      "required": false,
      "secret": false
    }
  ]
}`}</code>
      </pre>

      <h2>After generation</h2>
      <p>
        The selected version is copied into an isolated workspace, your values are written into its{" "}
        <code>.env</code> file, and the customized package is offered as a 72-hour download. The
        bot's original repository and branches stay unchanged.
      </p>
      <p>
        For the full field contract, read{" "}
        <a href="/docs/manifest">The veyra.json manifest</a>.
      </p>
    </>
  );
}
