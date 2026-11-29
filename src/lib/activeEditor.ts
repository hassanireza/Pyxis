import { useSyncExternalStore } from "react";
import type { EditorView } from "@uiw/react-codemirror";

/**
 * The CodeMirror editor that currently has the keyboard, so the on screen key bar can type into it.
 * `run` is set for code cells and runs that cell.
 */
export interface ActiveEditor {
  view: EditorView;
  kind: "python" | "markdown";
  run?: () => void;
}

let current: ActiveEditor | null = null;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

export function setActiveEditor(editor: ActiveEditor): void {
  current = editor;
  emit();
}

/** Clears only if `view` is still the active one, so a blur never clears a newer editor's claim. */
export function clearActiveEditor(view: EditorView): void {
  if (current?.view !== view) return;
  current = null;
  emit();
}

export function useActiveEditor(): ActiveEditor | null {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => current,
    () => null
  );
}

/** Types text at the caret. With `pair`, the caret lands between the two halves. */
export function typeIntoEditor(view: EditorView, text: string, pair = false): void {
  const { from, to } = view.state.selection.main;
  view.dispatch({
    changes: { from, to, insert: text },
    selection: { anchor: from + (pair ? Math.floor(text.length / 2) : text.length) },
    scrollIntoView: true
  });
  view.focus();
}
