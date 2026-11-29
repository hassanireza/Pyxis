import { usePreviewerStore } from "../../store/previewerStore";
import { usePreviewerEditor } from "./usePreviewerEditor";
import { EditorToolbar } from "./EditorToolbar";
import { WriteSurface } from "./WriteSurface";
import { MarkdownSourceView } from "./MarkdownSourceView";
import { PreviewSurface } from "./PreviewSurface";

export function PreviewerView() {
  const view = usePreviewerStore((s) => s.view);
  const editor = usePreviewerEditor();

  return (
    <>
      {/* The formatting row stays pinned above the scrolling document, within thumb reach of the keyboard. */}
      {view === "write" && <EditorToolbar editor={editor} />}
      <main className="app-main">
        <div className="previewer-body">
          {view === "write" && <WriteSurface editor={editor} />}
          {view === "markdown" && <MarkdownSourceView />}
          {view === "preview" && <PreviewSurface />}
        </div>
      </main>
    </>
  );
}
