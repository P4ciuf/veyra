import { Note } from "../../components/note";
import { ReviewsSection } from "../../components/reviews-section";
import { Section } from "../../components/section";
import { createPageMetadata } from "../../content/seo";
import { repositoryUrl } from "../../content/site";

/** Unique SEO metadata for the landing page. */
export const metadata = createPageMetadata({
  title: "Veyra",
  description:
    "Veyra is a free and open-source platform to discover, test, and download Discord bots.",
  path: "/",
});

/**
 * Landing page served at `/`.
 *
 * The product copy follows the root README and brand guidelines: Veyra is free
 * and open source, and the catalog, accounts and distribution flow are still
 * planned. Status labels keep that distinction visible instead of presenting
 * planned features as shipped ones.
 *
 * @returns The public home page.
 */
export default function Home() {
  return (
    <>
      <section className="vy-hero">
        <div className="vy-container">
          <div className="vy-hero-accent" />
          <p className="vy-eyebrow">Free and open source</p>
          <h1 className="vy-display">Open-source bots, ready to run, easy to trust.</h1>
          <p className="vy-lede">
            Veyra is a free, open-source platform for discovering, distributing, configuring,
            testing and hosting open-source Discord bots. The website and the official Discord
            server are designed to give you the same experience.
          </p>
          <Note title="Early development">
            The catalog, accounts and distribution flow are being built. The official bot skeleton,
            the bot standard, the manifest schema and the documentation are available today.
          </Note>
          <div className="vy-button-group">
            <a className="vy-button vy-button-primary" href="/features">
              Explore features
            </a>
            <a className="vy-button vy-button-secondary" href="/docs">
              Read the docs
            </a>
          </div>
        </div>
      </section>

      <Section
        eyebrow="The platform"
        title="What Veyra does"
        description="One ecosystem for discovering open-source bots and for publishing them."
      >
        <ul className="vy-card-grid">
          <li className="vy-card">
            <h3>Discover</h3>
            <p>
              A central catalog with categories, versions, requirements, license and documentation
              for each bot.
            </p>
            <span className="vy-card-meta">Catalog — planned</span>
          </li>
          <li className="vy-card">
            <h3>Configure and distribute</h3>
            <p>
              Choose a version, set a name and description, fill in the variables the bot needs, and
              receive a customized package.
            </p>
            <span className="vy-card-meta">Distribution flow — planned</span>
          </li>
          <li className="vy-card">
            <h3>Test and get support</h3>
            <p>
              Try bots in a private Discord category and open tickets that stay in sync with the
              support server.
            </p>
            <span className="vy-card-meta">Testing and tickets — planned</span>
          </li>
        </ul>
      </Section>

      <Section
        eyebrow="How it works"
        title="The documented distribution flow"
        description="The steps below are the target flow from the project README. They are not available on the website yet."
      >
        <ol className="vy-steps">
          <li className="vy-card vy-step">
            <h3 className="vy-h3">Pick a bot</h3>
            <p>Choose a category, then a bot and the version you want to run.</p>
          </li>
          <li className="vy-card vy-step">
            <h3 className="vy-h3">Configure it</h3>
            <p>
              Set the runtime name and description and provide the required environment variables.
            </p>
          </li>
          <li className="vy-card vy-step">
            <h3 className="vy-h3">Generate a package</h3>
            <p>
              Veyra builds a customized copy with your settings. The original repository stays
              unchanged.
            </p>
          </li>
          <li className="vy-card vy-step">
            <h3 className="vy-h3">Download and run</h3>
            <p>
              The package is served by a link valid for 72 hours, with a setup and hosting guide.
            </p>
          </li>
          <li className="vy-card vy-step">
            <h3 className="vy-h3">Share feedback</h3>
            <p>Once enabled, you can rate the bot and leave a comment after distributing it.</p>
          </li>
        </ol>
      </Section>

      <Section
        eyebrow="Current status"
        title="Built today"
        description="What already exists in the repository, without the planned features."
      >
        <ul className="vy-card-grid">
          <li className="vy-card">
            <h3>Official bot skeleton</h3>
            <p>
              Environment validation, recursive loading of commands and interactions, global command
              registration and graceful shutdown.
            </p>
          </li>
          <li className="vy-card">
            <h3>Open standards</h3>
            <p>
              The Veyra Bot Standard and the <code>veyra.json</code> manifest with an official JSON
              Schema for catalog submissions.
            </p>
          </li>
          <li className="vy-card">
            <h3>Documentation</h3>
            <p>
              Setup, architecture, contribution rules, security policy and a design system published
              alongside the code.
            </p>
            <a className="vy-card-meta" href={`${repositoryUrl}/blob/main/ROADMAP.md`}>
              Read the roadmap
            </a>
          </li>
        </ul>
      </Section>

      <ReviewsSection />

      <Section
        eyebrow="Community"
        title="Build with Veyra"
        description="Contribute code, prepare a bot for the catalog, or get help."
      >
        <ul className="vy-card-grid">
          <li className="vy-card">
            <h3>Submit a bot</h3>
            <p>
              Bots are proposed through the website, never through a pull request. Learn what your
              repository needs before publishing.
            </p>
            <a className="vy-card-meta" href="/docs/submit-a-bot">
              Read the submission guide
            </a>
          </li>
          <li className="vy-card">
            <h3>Get support</h3>
            <p>Report bugs, request features and find the private channel for security reports.</p>
            <a className="vy-card-meta" href="/support">
              See support options
            </a>
          </li>
          <li className="vy-card">
            <h3>Contribute to the platform</h3>
            <p>
              Core changes go through issues and pull requests; significant changes should be
              discussed first.
            </p>
            <a className="vy-card-meta" href={`${repositoryUrl}/blob/main/CONTRIBUTING.md`}>
              Read CONTRIBUTING.md
            </a>
          </li>
        </ul>
      </Section>
    </>
  );
}
