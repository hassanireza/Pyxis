import { ChevronDown, Play } from "lucide-react";
import { typeIntoEditor, useActiveEditor } from "../lib/activeEditor";
import { useKeyboardOpen } from "../lib/viewport";

interface Key {
  label: string;
  text: string;
  pair?: boolean;
}

const PYTHON_KEYS: Key[] = [
  { label: "Tab", text: "    " },
  { label: ":", text: ":" },
  { label: "( )", text: "()", pair: true },
  { label: "[ ]", text: "[]", pair: true },
  { label: "{ }", text: "{}", pair: true },
  { label: '" "', text: '""', pair: true },
  { label: "=", text: "=" },
  { label: "#", text: "#" },
  { label: "_", text: "_" },
  { label: ".", text: "." },
  { label: ",", text: "," }
];

const MARKDOWN_KEYS: Key[] = [
  { label: "#", text: "# " },
  { label: "*", text: "*" },
  { label: "-", text: "- " },
  { label: "[ ]", text: "[]", pair: true },
  { label: "( )", text: "()", pair: true },
  { label: "`", text: "``", pair: true },
  { label: ">", text: "> " },
  { label: "|", text: "|" }
];

/**
 * A row of keys above the on screen keyboard for the characters that are slow to reach on a phone.
 * It shows only while the keyboard is open and a code editor has focus. Buttons keep focus in the editor.
 */
export function KeyBar() {
  const keyboardOpen = useKeyboardOpen();
  const editor = useActiveEditor();
  if (!keyboardOpen || !editor) return null;

  const keys = editor.kind === "python" ? PYTHON_KEYS : MARKDOWN_KEYS;
  const keepFocus = (e: { preventDefault: () => void }) => e.preventDefault();

  return (
    <div className="keybar" role="toolbar" aria-label="Extra keys">
      <div className="keybar-scroll">
        {keys.map((key) => (
          <button
            key={key.label}
            type="button"
            className="key"
            onPointerDown={keepFocus}
            onMouseDown={keepFocus}
            onClick={() => typeIntoEditor(editor.view, key.text, key.pair)}
          >
            {key.label}
          </button>
        ))}
      </div>
      <div className="keybar-end">
        {editor.run ? (
          <button type="button" className="key key-accent" onPointerDown={keepFocus} onMouseDown={keepFocus} onClick={editor.run} aria-label="Run cell">
            <Play size={14} strokeWidth={1.6} fill="currentColor" aria-hidden="true" />
            Run
          </button>
        ) : null}
        <button
          type="button"
          className="key"
          onPointerDown={keepFocus}
          onMouseDown={keepFocus}
          onClick={() => (document.activeElement as HTMLElement | null)?.blur()}
          aria-label="Hide keyboard"
        >
          <ChevronDown size={18} strokeWidth={1.5} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
