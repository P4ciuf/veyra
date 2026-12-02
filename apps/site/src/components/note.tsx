import type { ReactNode } from "react";
import { Icon } from "./icon";

/** Status variants supported by the inline note component. */
export type NoteVariant = "info" | "warning";

/** Configuration for an inline note. */
export interface NoteProps {
  /** Short status headline, e.g. "Incomplete guide". */
  title: string;
  /** Note body, usually one or two sentences. */
  children: ReactNode;
  /** Status color and icon; defaults to `info`. */
  variant?: NoteVariant;
}

/**
 * Renders a persistent inline status message with an icon, a text label and a
 * tinted surface. Color is never the only signal.
 *
 * @param props - Note configuration.
 * @returns An aside element with the status message.
 */
export function Note({ title, children, variant = "info" }: NoteProps) {
  return (
    <aside className={`vy-note vy-note-${variant}`}>
      <Icon name={variant === "warning" ? "alert" : "info"} className="vy-note-icon" />
      <div>
        <p className="vy-note-title">{title}</p>
        <div className="vy-note-body">{children}</div>
      </div>
    </aside>
  );
}
