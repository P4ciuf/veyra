import type { ReactNode } from "react";

/** Names of the small outline icons used across the public site. */
export type IconName = "alert" | "book" | "close" | "external" | "info" | "menu";

/** Decorative icon drawing that inherits the surrounding text color. */
export interface IconProps {
  /** Which outline drawing to render. */
  name: IconName;
  /** Optional class for sizing or spacing. */
  className?: string;
}

/**
 * Outline drawings on a 24px grid with a consistent 1.5px stroke.
 * Each icon is decorative: the adjacent text always carries the meaning.
 */
const iconPaths: Record<IconName, ReactNode> = {
  alert: (
    <>
      <path d="M10.3 3.6 2.4 17a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.6a2 2 0 0 0-3.4 0Z" />
      <path d="M12 9v4" />
      <path d="M12 17h.01" />
    </>
  ),
  book: (
    <>
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" />
    </>
  ),
  close: (
    <>
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </>
  ),
  external: (
    <>
      <path d="M15 3h6v6" />
      <path d="M10 14 21 3" />
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5" />
      <path d="M12 8h.01" />
    </>
  ),
  menu: (
    <>
      <path d="M4 6h16" />
      <path d="M4 12h16" />
      <path d="M4 18h16" />
    </>
  ),
};

/**
 * Renders a decorative outline icon with `aria-hidden` and `currentColor`.
 *
 * @param props - Icon configuration.
 * @param props.name - Drawing to render.
 * @param props.className - Optional class for size and spacing.
 * @returns An inline SVG element.
 */
export function Icon({ name, className }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {iconPaths[name]}
    </svg>
  );
}
