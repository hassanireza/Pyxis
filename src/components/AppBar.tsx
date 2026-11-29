import type { ReactNode } from "react";
import { LogoMark } from "./icons";

/** The top bar: brand mark, an editable title with a status line, and the actions. */
export function AppBar({
  title,
  onTitle,
  titleLabel,
  subtitle,
  modeSwitch,
  children
}: {
  title: string;
  onTitle: (value: string) => void;
  titleLabel: string;
  subtitle: ReactNode;
  /** Mode switch shown in the bar on wide screens. Phones use the bottom bar instead. */
  modeSwitch: ReactNode;
  children: ReactNode;
}) {
  return (
    <header className="appbar">
      <div className="appbar-brand" aria-hidden="true">
        <LogoMark size={30} />
      </div>
      <div className="appbar-wide-only">{modeSwitch}</div>
      <div className="title-field">
        <input
          className="title-input"
          value={title}
          aria-label={titleLabel}
          spellCheck={false}
          autoComplete="off"
          enterKeyHint="done"
          onChange={(e) => onTitle(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") e.currentTarget.blur();
          }}
        />
        <div className="title-sub">{subtitle}</div>
      </div>
      <div className="appbar-actions">{children}</div>
    </header>
  );
}
