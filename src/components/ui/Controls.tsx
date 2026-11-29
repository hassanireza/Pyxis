import type { LucideIcon } from "lucide-react";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { useState } from "react";
import { getThemePref, setThemePref, type ThemePref } from "../../lib/theme";

interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  /** Required: it is the accessible name and the tooltip. */
  label: string;
  icon: LucideIcon;
  active?: boolean;
  size?: number;
}

/** A 44 by 44 touch target holding a single icon. */
export function IconButton({ label, icon: Icon, active, size = 20, className = "", ...rest }: IconButtonProps) {
  return (
    <button
      type="button"
      className={`icon-btn${active ? " is-active" : ""}${className ? ` ${className}` : ""}`}
      aria-label={label}
      title={label}
      aria-pressed={active}
      {...rest}
    >
      <Icon size={size} strokeWidth={1.5} aria-hidden="true" />
    </button>
  );
}

interface MenuItemProps {
  icon: LucideIcon;
  label: string;
  hint?: string;
  danger?: boolean;
  disabled?: boolean;
  onClick: () => void;
}

/** A full width row for sheets. */
export function MenuItem({ icon: Icon, label, hint, danger, disabled, onClick }: MenuItemProps) {
  return (
    <button type="button" className={`menu-item${danger ? " is-danger" : ""}`} disabled={disabled} onClick={onClick}>
      <span className="menu-icon">
        <Icon size={19} strokeWidth={1.4} aria-hidden="true" />
      </span>
      <span className="menu-text">
        <span>{label}</span>
        {hint ? <small>{hint}</small> : null}
      </span>
    </button>
  );
}

export function MenuSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="menu-section">
      <h3 className="eyebrow">{title}</h3>
      {children}
    </section>
  );
}

interface SegmentedProps<T extends string> {
  label: string;
  value: T;
  options: { value: T; label: string; icon?: LucideIcon }[];
  onChange: (value: T) => void;
  className?: string;
}

/** Equal width choice control. Used for the theme and the previewer views. */
export function Segmented<T extends string>({ label, value, options, onChange, className = "" }: SegmentedProps<T>) {
  return (
    <div className={`segmented ${className}`} role="tablist" aria-label={label}>
      {options.map(({ value: v, label: text, icon: Icon }) => (
        <button
          key={v}
          type="button"
          role="tab"
          aria-selected={value === v}
          className={value === v ? "is-active" : ""}
          onClick={() => onChange(v)}
        >
          {Icon ? <Icon size={16} strokeWidth={1.5} aria-hidden="true" /> : null}
          <span>{text}</span>
        </button>
      ))}
    </div>
  );
}

export function ThemeSetting() {
  const [pref, setPref] = useState<ThemePref>(getThemePref);
  return (
    <div className="menu-pad">
      <Segmented
        label="Theme"
        value={pref}
        options={[
          { value: "dark", label: "Dusk" },
          { value: "light", label: "Vellum" },
          { value: "system", label: "System" }
        ]}
        onChange={(next) => {
          setPref(next);
          setThemePref(next);
        }}
      />
    </div>
  );
}
