import { createPageMetadata } from "../../content/seo";
import { Note } from "../../components/note";
import { PageHeader } from "../../components/page-header";
import { Section } from "../../components/section";

/** Canonical title and description for the public features route. */
export const metadata = createPageMetadata({
  title: "Features | Veyra",
  description: "Discover the features of Veyra, a free platform for open-source Discord bots.",
  path: "/features",
});

/**
 * Public features page. Planned features are labelled as such so the page
 * matches the implementation status recorded in `README.md` and `ROADMAP.md`.
 *
 * @returns The features page.
 */
export default function FeaturesPage() {
  return (
    <>
      <PageHeader
        eyebrow="Platform"
        title="Features"
        description="Veyra is designed around one ecosystem: a website for discovery and configuration, and an official Discord bot for distribution and support."
      />

      <Section
        eyebrow="Status"
        title="What exists today"
        description="The foundations are in place; the user-facing flows below are still being built."
      >
        <ul className="vy-card-grid">
          <li className="vy-card">
            <h3>Official Discord bot</h3>
            <p>
              A runnable skeleton with environment validation, a recursive interaction loader,
              global slash-command registration, an interaction dispatcher and graceful shutdown.
            </p>
          </li>
          <li className="vy-card">
            <h3>Open specifications</h3>
            <p>
              The Veyra Bot Standard, the <code>veyra.json</code> manifest and its JSON Schema
              define how bots are described and reviewed before publication.
            </p>
          </li>
          <li className="vy-card">
            <h3>Documentation and design system</h3>
            <p>
              Guides for contributors and bot authors, a security policy, and a token-based visual
              identity for every Veyra surface.
            </p>
          </li>
        </ul>
      </Section>

      <Section
        eyebrow="Planned"
        title="Platform features"
        description="These are the target features documented in the README and roadmap."
      >
        <ul className="vy-card-grid">
          <li className="vy-card">
            <h3>Accounts and dashboard</h3>
            <p>
              Registration and sign-in with secure sessions, plus a personal dashboard for
              distribution history, requests, tickets and reviews.
            </p>
            <span className="vy-card-meta">Planned</span>
          </li>
          <li className="vy-card">
            <h3>Bot distribution</h3>
            <p>
              An interactive flow on Discord and a fuller configuration flow on the website, ending
              in a download link valid for 72 hours and a setup guide.
            </p>
            <span className="vy-card-meta">Planned</span>
          </li>
          <li className="vy-card">
            <h3>Bot configuration</h3>
            <p>
              A generated form for the variables declared in <code>veyra.json</code>, written into a
              custom package while the original repository stays unchanged.
            </p>
            <span className="vy-card-meta">Planned</span>
          </li>
          <li className="vy-card">
            <h3>Veyra branding</h3>
            <p>
              Distributed bots keep the activity text <code>Taken by Veyra</code>, the attribution
              block and links to the official website and Discord server.
            </p>
            <span className="vy-card-meta">Planned</span>
          </li>
          <li className="vy-card">
            <h3>Bot submissions</h3>
            <p>
              Registered users propose a bot from a dedicated public repository; staff review
              technical, licensing and security requirements before publication.
            </p>
            <span className="vy-card-meta">Planned</span>
          </li>
          <li className="vy-card">
            <h3>Tickets and support</h3>
            <p>
              Tickets opened on the website sync with a dedicated Discord channel, with two-way
              replies, attachments and a unique ticket ID.
            </p>
            <span className="vy-card-meta">Planned</span>
          </li>
          <li className="vy-card">
            <h3>Private testing</h3>
            <p>
              A command creates a private Discord category with a guide channel, where you can try a
              bot and invite other users before downloading it.
            </p>
            <span className="vy-card-meta">Planned</span>
          </li>
          <li className="vy-card">
            <h3>Reviews</h3>
            <p>
              A rating and comment for every distributed bot, with the overall rating shown in the
              catalog. Reviews are not published yet.
            </p>
            <span className="vy-card-meta">Planned</span>
          </li>
        </ul>
      </Section>

      <Section
        eyebrow="Security and privacy"
        title="How sensitive values are handled"
        description="The rules below are part of the project's documented commitments."
      >
        <Note title="Planned behavior">
          The distribution flow and its privacy controls are described in the README; the
          distribution service is not implemented yet.
        </Note>
        <div className="vy-prose">
          <ul>
            <li>
              Environment variables such as tokens and API keys are never shown in public embeds or
              made accessible to other users.
            </li>
            <li>
              Values are never written to logs and are not stored after generation without consent.
            </li>
            <li>Download links expire after 72 hours.</li>
            <li>Every submitted bot goes through manual review and security checks.</li>
          </ul>
        </div>
      </Section>
    </>
  );
}
