import { useRef } from "react";
import { Check, Ellipsis, Pencil } from "lucide-react";
import CodeMirror, { type EditorView } from "@uiw/react-codemirror";
import { markdown } from "@codemirror/lang-markdown";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { MarkdownCellModel } from "../types";
import { useNotebookStore } from "../store/notebookStore";
import { clearActiveEditor, setActiveEditor } from "../lib/activeEditor";
import { pyxisEditorTheme } from "../lib/editorTheme";
import { IconButton } from "./ui/Controls";

const EXTENSIONS = [markdown(), ...pyxisEditorTheme];

export function MarkdownCell({ cell, number, onMore }: { cell: MarkdownCellModel; number: string; onMore: () => void }) {
  const updateSource = useNotebookStore((s) => s.updateSource);
  const setMarkdownEditing = useNotebookStore((s) => s.setMarkdownEditing);
  const setActiveCell = useNotebookStore((s) => s.setActiveCell);
  const activeCellId = useNotebookStore((s) => s.activeCellId);
  const viewRef = useRef<EditorView | null>(null);
  const active = activeCellId === cell.id;

  if (cell.isEditing) {
    return (
      <article
        className={`cell markdown-cell is-editing${active ? " is-active" : ""}`}
        onFocus={() => {
          setActiveCell(cell.id);
          if (viewRef.current) setActiveEditor({ view: viewRef.current, kind: "markdown" });
        }}
        onBlur={() => {
          if (viewRef.current) clearActiveEditor(viewRef.current);
        }}
      >
        <header className="cell-head">
          <span className="cell-num">{number}</span>
          <span className="eyebrow">Text</span>
          <span className="cell-spacer" />
          <button type="button" className="btn btn-run" onClick={() => setMarkdownEditing(cell.id, false)} title="Done (Shift + Enter)">
            <Check size={16} strokeWidth={1.6} aria-hidden="true" />
            <span className="label">Done</span>
          </button>
          <IconButton label="Cell actions" icon={Ellipsis} onClick={onMore} />
        </header>
        <div className="cell-pane cell-editor">
          <CodeMirror
            value={cell.source}
            height="auto"
            minHeight="72px"
            theme="none"
            extensions={EXTENSIONS}
            basicSetup={{ lineNumbers: false, foldGutter: false, highlightActiveLine: false }}
            onCreateEditor={(view) => {
              viewRef.current = view;
              // Entering edit mode puts the caret at the end of the text, ready to keep writing.
              view.dispatch({ selection: { anchor: view.state.doc.length } });
              view.focus();
            }}
            onChange={(value) => updateSource(cell.id, value)}
            onKeyDown={(e) => {
              if (e.shiftKey && e.key === "Enter") {
                e.preventDefault();
                setMarkdownEditing(cell.id, false);
              }
            }}
          />
        </div>
      </article>
    );
  }

  return (
    <article className={`cell markdown-cell is-rendered${active ? " is-active" : ""}`} onFocus={() => setActiveCell(cell.id)}>
      <header className="cell-head">
        <span className="cell-num">{number}</span>
        <span className="eyebrow">Text</span>
        <span className="cell-spacer" />
        <IconButton label="Edit text" icon={Pencil} size={18} onClick={() => setMarkdownEditing(cell.id, true)} />
        <IconButton label="Cell actions" icon={Ellipsis} onClick={onMore} />
      </header>
      <div
        className="markdown-body cell-markdown"
        role="button"
        tabIndex={0}
        aria-label="Edit text"
        onClick={(e) => {
          // Tap to edit, but never steal a link tap or the end of a text selection.
          if ((e.target as HTMLElement).closest("a")) return;
          if (window.getSelection()?.toString()) return;
          setMarkdownEditing(cell.id, true);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" && e.target === e.currentTarget) setMarkdownEditing(cell.id, true);
        }}
      >
        <ReactMarkdown remarkPlugins={[remarkGfm]}>
          {cell.source.trim() ? cell.source : "*Empty. Tap to write something.*"}
        </ReactMarkdown>
      </div>
    </article>
  );
}
