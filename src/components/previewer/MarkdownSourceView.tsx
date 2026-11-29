import { useRef } from "react";
import CodeMirror, { type EditorView } from "@uiw/react-codemirror";
import { markdown as markdownLang } from "@codemirror/lang-markdown";
import { usePreviewerStore } from "../../store/previewerStore";
import { clearActiveEditor, setActiveEditor } from "../../lib/activeEditor";
import { pyxisEditorTheme } from "../../lib/editorTheme";

const EXTENSIONS = [markdownLang(), ...pyxisEditorTheme];

export function MarkdownSourceView() {
  const doc = usePreviewerStore((s) => s.doc);
  const setMarkdown = usePreviewerStore((s) => s.setMarkdown);
  const viewRef = useRef<EditorView | null>(null);

  return (
    <div
      className="markdown-source-wrap"
      onFocus={() => {
        if (viewRef.current) setActiveEditor({ view: viewRef.current, kind: "markdown" });
      }}
      onBlur={() => {
        if (viewRef.current) clearActiveEditor(viewRef.current);
      }}
    >
      <CodeMirror
        value={doc.markdown}
        height="auto"
        minHeight="50dvh"
        theme="none"
        extensions={EXTENSIONS}
        basicSetup={{ lineNumbers: false, foldGutter: false, highlightActiveLine: false }}
        onCreateEditor={(view) => {
          viewRef.current = view;
        }}
        onChange={(value) => setMarkdown(value)}
      />
    </div>
  );
}
