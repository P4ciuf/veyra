import { createPageMetadata } from "../../content/seo";
import { Note } from "../../components/note";
import { PageHeader } from "../../components/page-header";
import { Section } from "../../components/section";
import { repositoryUrl, securityReportUrl } from "../../content/site";

/** Canonical title and description for the support route and its two channels. */
export const metadata = createPageMetadata({
  title: "Support | Veyra",
  description:
    "Get support through the official Discord server or by creating an account and opening a ticket on the website.",
  path: "/support",
});

/**
 * Contact and support page. It presents the two documented support channels and
 * marks the links that the repository does not publish as placeholders instead
 * of inventing destinations.
 *
 * @returns The support page.
 */
export default function SupportPage() {
  return (
    <>
      <PageHeader
        eyebrow="Support"
        title="Get support"
        description="There are two ways to get help: the official Discord server, or a ticket on this website."
      />

      <Section
        eyebrow="Support channels"
        title="Choose how to ask"
        description="Use the channel that fits your question."
      >
        <ul className="vy-card-grid">
          <li className="vy-card">
            <h3>Official Discord server</h3>
            <p>
              Ask the community and the moderation team on Veyra&apos;s official Discord server.
              Conduct reports also go to that team.
            </p>
            <p className="vy-placeholder">
              Placeholder — official Discord invite URL is not published in the project
              documentation.
            </p>
          </li>
          <li className="vy-card">
            <h3>Website ticket</h3>
            <p>
              Create an account, sign in and open a ticket from your dashboard. An account
              (registration) is required to open a ticket on the website.
            </p>
            <div className="vy-placeholder-list">
              <p className="vy-placeholder">Placeholder — registration route not published</p>
              <p className="vy-placeholder">Placeholder — login route not published</p>
              <p className="vy-placeholder">Placeholder — ticket route not published</p>
            </div>
          </li>
        </ul>
        <Note title="Not available yet" variant="warning">
          Registration, sign-in and website tickets are planned features, not live routes. The
          placeholders above are not links.
        </Note>
      </Section>

      <Section
        eyebrow="Other channels"
        title="Bugs and security"
        description="Use these existing channels for code issues and private reports."
      >
        <ul className="vy-card-grid">
          <li className="vy-card">
            <h3>Bugs and feature requests</h3>
            <p>
              Use the GitHub issue tracker for the core bot, website or API. Include the affected
              application, reproduction steps, expected and actual behavior, and redacted error
              messages.
            </p>
            <a className="vy-card-meta" href={`${repositoryUrl}/issues`}>
              Open the issue tracker
            </a>
          </li>
          <li className="vy-card">
            <h3>Security vulnerabilities</h3>
            <p>
              Do not open a public issue. Use GitHub Private Vulnerability Reporting; a good report
              includes the component, version or commit, impact and reproduction steps.
            </p>
            <a className="vy-card-meta" href={securityReportUrl}>
              Report a vulnerability privately
            </a>
          </li>
        </ul>
      </Section>
    </>
  );
}
