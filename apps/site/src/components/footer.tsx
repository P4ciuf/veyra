import logoImage from "../assets/veyra-logo.png";
import { footerGroups, repositoryUrl, securityReportUrl } from "../content/site";
import { Icon } from "./icon";

/** Static import object in Next.js, URL string in the Vitest asset plugin. */
const logoSrc = typeof logoImage === "string" ? logoImage : logoImage.src;

/**
 * Global footer with the project identity, grouped destinations and the policy
 * links that exist in the repository documentation. External links receive
 * `target="_blank"` and `rel="noopener noreferrer"` only when `link.external` is
 * set, so internal destinations keep the default navigation behavior.
 *
 * @returns The site footer element.
 */
export function Footer() {
  return (
    <footer className="vy-footer">
      <div className="vy-container">
        <div className="vy-footer-top">
          <div className="vy-footer-brand">
            <a href="/" className="vy-brand" aria-label="Veyra home">
              <img src={logoSrc} alt="" width={32} height={32} className="vy-logo" />
              <span className="vy-wordmark">Veyra</span>
            </a>
            <p>
              Free and open-source platform for discovering, distributing, configuring, testing and
              hosting open-source Discord bots.
            </p>
          </div>

          <div className="vy-footer-groups">
            {footerGroups.map((group) => (
              <nav
                key={group.title}
                aria-label={`Footer: ${group.title}`}
                className="vy-footer-group"
              >
                <h2 className="vy-footer-heading">{group.title}</h2>
                <ul>
                  {group.links.map((link) => (
                    <li key={link.href}>
                      <a
                        href={link.href}
                        aria-label={
                          link.external ? `${link.label} (opens in a new tab)` : undefined
                        }
                        {...(link.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      >
                        {link.label}
                        {link.external ? <Icon name="external" className="vy-footer-icon" /> : null}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <div className="vy-footer-bottom">
          <p>
            Veyra is free and open source under the{" "}
            <a href={`${repositoryUrl}/blob/main/LICENSE`}>Apache-2.0 license</a>. Made by P4ciuf.
          </p>
          <a href={securityReportUrl}>Report a vulnerability privately</a>
        </div>
      </div>
    </footer>
  );
}
