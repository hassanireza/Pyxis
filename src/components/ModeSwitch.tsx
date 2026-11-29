import { BookOpen, FileText } from "lucide-react";
import { Segmented } from "./ui/Controls";

export type AppMode = "notebook" | "previewer";

interface Props {
  mode: AppMode;
  onChange: (mode: AppMode) => void;
}

/** Compact switch for wide screens, shown inside the top bar. */
export function ModeSwitch({ mode, onChange }: Props) {
  return (
    <Segmented<AppMode>
      label="App mode"
      value={mode}
      className="segmented-inline"
      options={[
        { value: "notebook", label: "Notebook", icon: BookOpen },
        { value: "previewer", label: "Writer", icon: FileText }
      ]}
      onChange={onChange}
    />
  );
}

/** Bottom navigation for phones: the two tools sit under the thumb. */
export function BottomNav({ mode, onChange }: Props) {
  const items: { value: AppMode; label: string; icon: typeof BookOpen }[] = [
    { value: "notebook", label: "Notebook", icon: BookOpen },
    { value: "previewer", label: "Writer", icon: FileText }
  ];
  return (
    <nav className="tabbar" aria-label="Tools">
      {items.map(({ value, label, icon: Icon }) => (
        <button
          key={value}
          type="button"
          className={`tabbar-item${mode === value ? " is-active" : ""}`}
          aria-current={mode === value ? "page" : undefined}
          onClick={() => onChange(value)}
        >
          <Icon size={22} strokeWidth={1.4} aria-hidden="true" />
          <span>{label}</span>
        </button>
      ))}
    </nav>
  );
}
