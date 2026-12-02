"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import logoImage from "../assets/veyra-logo.png";
import { primaryNavLinks, submitBotPath } from "../content/site";
import { Icon } from "./icon";

/** Stable id of the mobile drawer, referenced by `aria-controls`. */
const mobileNavId = "site-mobile-nav";

/**
 * Marks a top-level link as current on its own route and on nested routes, so
 * every documentation page keeps the Docs entry active.
 *
 * @param pathname - Active route, or `null` outside a Next.js router context.
 * @param href - Link destination to compare.
 * @returns Whether the link represents the current section.
 */
function isActive(pathname: string | null, href: string): boolean {
  if (!pathname) {
    return false;
  }
  return pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
}

/**
 * Resolves the logo URL in both Next.js (static image object) and Vitest (where
 * the asset plugin returns a URL string).
 */
const logoSrc = typeof logoImage === "string" ? logoImage : logoImage.src;

/**
 * Global top-level navigation: official logo, primary links and the two project
 * actions. `Submit Bot` points to the documented submission guide; `Dashboard`
 * is intentionally disabled because no dashboard route exists in the project.
 * On small screens both links and actions move into a keyboard-accessible drawer.
 *
 * @returns The sticky site header.
 */
export function Navbar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  // A link inside the drawer changes the route; the drawer should not stay open.
  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  // Escape is the documented dismissal key for drawers.
  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  return (
    <header className="vy-navbar">
      <div className="vy-container vy-navbar-inner">
        <a href="/" className="vy-brand" aria-label="Veyra home">
          <img src={logoSrc} alt="" width={32} height={32} className="vy-logo" />
          <span className="vy-wordmark">Veyra</span>
        </a>

        <nav aria-label="Primary navigation" className="vy-nav-links">
          {primaryNavLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="vy-nav-link"
              aria-current={isActive(pathname, link.href) ? "page" : undefined}
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="vy-nav-actions">
          <button
            type="button"
            className="vy-button vy-button-secondary vy-nav-cta"
            aria-disabled="true"
            title="Dashboard is planned; no dashboard route exists yet"
          >
            Dashboard <span className="vy-button-hint">planned</span>
          </button>
          <a href={submitBotPath} className="vy-button vy-button-primary vy-nav-cta">
            Submit Bot
          </a>
          <button
            ref={menuButtonRef}
            type="button"
            className="vy-menu-button"
            aria-label={isOpen ? "Close menu" : "Open menu"}
            aria-expanded={isOpen}
            aria-controls={mobileNavId}
            onClick={() => setIsOpen((open) => !open)}
          >
            <Icon name={isOpen ? "close" : "menu"} />
          </button>
        </div>
      </div>

      <nav
        id={mobileNavId}
        aria-label="Mobile navigation"
        className="vy-mobile-nav"
        hidden={!isOpen}
      >
        <div className="vy-container vy-mobile-nav-inner">
          {primaryNavLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="vy-nav-link"
              aria-current={isActive(pathname, link.href) ? "page" : undefined}
              onClick={() => setIsOpen(false)}
            >
              {link.label}
            </a>
          ))}
          <a
            href={submitBotPath}
            className="vy-button vy-button-primary"
            onClick={() => setIsOpen(false)}
          >
            Submit Bot
          </a>
          <button
            type="button"
            className="vy-button vy-button-secondary"
            aria-disabled="true"
            title="Dashboard is planned; no dashboard route exists yet"
          >
            Dashboard <span className="vy-button-hint">planned</span>
          </button>
        </div>
      </nav>
    </header>
  );
}
