import { createPageMetadata } from "../../content/seo";
import { Note } from "../../components/note";
import { PageHeader } from "../../components/page-header";
import { Section } from "../../components/section";
import { repositoryUrl, securityReportUrl } from "../../content/site";

/** Canonical title and description for the legal and policies route. */
export const metadata = createPageMetadata({
  title: "Legal and policies | Veyra",
  description: "License, security policy, code of conduct and bot publication rules for Veyra.",
  path: "/legal",
});

/**
 * Legal and policy page. It links to the authoritative documents in the
 * repository and marks policies that the roadmap still lists as to do.
 *
 * @returns The legal page.
 */
export default function LegalPage() {
  return (
    <>
      <PageHeader
        eyebrow="Project policies"
        title="Legal and policies"
        description="The documents below are the policies that exist in the Veyra repository today."
      />

      <Section title="License" description="The platform and the bots in its catalog.">
        <div className="vy-prose">
          <p>
            Veyra is distributed under the{" "}
            <a href={`${repositoryUrl}/blob/main/LICENSE`}>Apache License 2.0 (Apache-2.0)</a>. The
            complete text is in the repository.
          </p>
          <p>
            Catalog bots keep the license chosen by their authors. Submissions must use an
            OSI-approved open-source license that permits commercial use, modification and
            redistribution, and the license declared in <code>veyra.json</code> must match the
            repository's <code>LICENSE</code> file.
          </p>
        </div>
      </Section>

      <Section title="Security" description="How to report a vulnerability.">
        <div className="vy-prose">
          <p>
            Security issues must never be filed as public issues, pull requests or discussions. Use{" "}
            <a href={securityReportUrl}>GitHub Private Vulnerability Reporting</a>, or contact the
            maintainer through GitHub if that channel is unavailable. Veyra follows coordinated
            disclosure: reports stay private until a fix is available and reporters are credited if
            they wish.
          </p>
          <p>
            The full scope, supported versions, response process and safe-harbor terms are in the{" "}
            <a href={`${repositoryUrl}/blob/main/SECURITY.md`}>security policy</a>.
          </p>
        </div>
      </Section>

      <Section title="Community" description="Expected behavior in Veyra spaces.">
        <div className="vy-prose">
          <p>
            The <a href={`${repositoryUrl}/blob/main/CODE_OF_CONDUCT.md`}>Code of Conduct</a>{" "}
            applies to the Discord server, repositories, project discussions and anyone representing
            Veyra. It is adapted from Contributor Covenant version 3.0. Reports go to the moderation
            team or the maintainers and are handled confidentially.
          </p>
          <p>
            Contributions to core applications go through{" "}
            <a href={`${repositoryUrl}/blob/main/CONTRIBUTING.md`}>CONTRIBUTING.md</a>. Catalog bots
            are never added through a pull request.
          </p>
        </div>
      </Section>

      <Section title="Bot publication" description="Rules a bot must meet before it is listed.">
        <div className="vy-prose">
          <p>
            The <a href="/docs/manifest">manifest reference</a> and the{" "}
            <a href="/docs/submit-a-bot">submission guide</a> summarize the contract for bot
            authors. The authoritative sources are the{" "}
            <a href={`${repositoryUrl}/blob/main/docs/bot-standard/VBS-SPECIFICATION.md`}>
              Veyra Bot Standard
            </a>{" "}
            and the{" "}
            <a href={`${repositoryUrl}/blob/main/docs/specifications/bot-metadata.md`}>
              bot metadata specification
            </a>
            .
          </p>
        </div>
      </Section>

      <Section title="Terms and privacy" description="Documents that are not published yet.">
        <Note title="Placeholder section" variant="warning">
          The roadmap lists terms of service and a privacy policy (GDPR) as Phase 8 tasks. No such
          documents exist in the repository, so none are presented here.
        </Note>
      </Section>
    </>
  );
}
