import { useEffect, useRef } from "react";
import { Ellipsis, Loader, Play, Zap } from "lucide-react";
import CodeMirror, { type EditorView } from "@uiw/react-codemirror";
import { python } from "@codemirror/lang-python";
import { CodeCellModel } from "../types";
import { useNotebookStore } from "../store/notebookStore";
import { clearActiveEditor, setActiveEditor } from "../lib/activeEditor";
import { pyxisEditorTheme } from "../lib/editorTheme";
import { OutputRenderer } from "./OutputRenderer";
import { IconButton } from "./ui/Controls";

const EXTENSIONS = [python(), ...pyxisEditorTheme];

export function CodeCell({ cell, number, onMore }: { cell: CodeCellModel; number: string; onMore: () => void }) {
  const updateSource = useNotebookStore((s) => s.updateSource);
  const runCell = useNotebookStore((s) => s.runCell);
  const setActiveCell = useNotebookStore((s) => s.setActiveCell);
  const activeCellId = useNotebookStore((s) => s.activeCellId);
  const toggleLiveMode = useNotebookStore((s) => s.toggleLiveMode);

  const debounceRef = useRef<number | null>(null);
  const viewRef = useRef<EditorView | null>(null);
  // Always runs the latest cell id, even though the key bar captured the callback once.
  const runRef = useRef<() => void>(() => undefined);
  runRef.current = () => void runCell(cell.id);

  // Live mode: re-run the cell automatically a moment after typing stops.
  useEffect(() => {
    if (!cell.liveMode) return;
    if (debounceRef.current) window.clearTimeout(debounceRef.current);
    debounceRef.current = window.setTimeout(() => {
      void runCell(cell.id);
    }, 700);
    return () => {
      if (debounceRef.current) window.clearTimeout(debounceRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cell.source, cell.liveMode]);

  const prompt = cell.isRunning ? "*" : cell.executionCount !== null ? String(cell.executionCount) : " ";
  const hasOutput = cell.outputs.length > 0 || cell.isRunning;
  const active = activeCellId === cell.id;

  return (
    <article
      className={`cell code-cell${active ? " is-active" : ""}`}
      onFocus={() => {
        setActiveCell(cell.id);
        if (viewRef.current) setActiveEditor({ view: viewRef.current, kind: "python", run: () => runRef.current() });
      }}
      onBlur={() => {
        if (viewRef.current) clearActiveEditor(viewRef.current);
      }}
    >
      <header className="cell-head">
        <span className="cell-num">{number}</span>
        <span className="prompt-chip">In [{prompt}]</span>
        <span className="cell-spacer" />
        <IconButton
          label={cell.liveMode ? "Live mode on: re-runs as you type" : "Live mode: re-run as you type"}
          icon={Zap}
          size={18}
          active={!!cell.liveMode}
          onClick={() => toggleLiveMode(cell.id)}
        />
        <button type="button" className="btn btn-run" onClick={() => void runCell(cell.id)} aria-label="Run cell" title="Run (Ctrl or Cmd + Enter)">
          {cell.isRunning ? <Loader size={15} strokeWidth={1.6} className="spin" aria-hidden="true" /> : <Play size={14} strokeWidth={1.6} fill="currentColor" aria-hidden="true" />}
          <span className="label">Run</span>
        </button>
        <IconButton label="Cell actions" icon={Ellipsis} onClick={onMore} />
      </header>

      <div className="cell-pane cell-editor">
        <CodeMirror
          value={cell.source}
          height="auto"
          minHeight="88px"
          theme="none"
          extensions={EXTENSIONS}
          basicSetup={{ lineNumbers: true, foldGutter: false, highlightActiveLine: false, autocompletion: true }}
          onCreateEditor={(view) => {
            viewRef.current = view;
          }}
          onChange={(value) => updateSource(cell.id, value)}
          onKeyDown={(e) => {
            if ((e.metaKey || e.ctrlKey || e.shiftKey) && e.key === "Enter") {
              e.preventDefault();
              void runCell(cell.id);
            }
          }}
        />
      </div>

      {hasOutput ? (
        <div className="cell-pane cell-output-pane" aria-live="polite">
          <div className="pane-head">
            <span className={`status-dot ${cell.isRunning ? "running" : "done"}`} aria-hidden="true" />
            <span className="eyebrow">Output</span>
            {cell.durationMs !== undefined && !cell.isRunning ? <span className="duration">{(cell.durationMs / 1000).toFixed(2)}s</span> : null}
          </div>
          <div className="output-scroll">
            {cell.isRunning && cell.outputs.length === 0 ? <div className="running-indicator">Running…</div> : null}
            <OutputRenderer outputs={cell.outputs} />
          </div>
        </div>
      ) : null}
    </article>
  );
}
