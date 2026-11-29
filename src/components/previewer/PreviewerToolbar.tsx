import { Braces, ClipboardCopy, Download, Ellipsis, Eye, FilePlus, FileText, Pencil, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { usePreviewerStore, type PreviewerView } from "../../store/previewerStore";
import { useNotebookStore } from "../../store/notebookStore";
import { markdownToHtml } from "../../lib/previewerEditor";
import { copyToClipboard, downloadHtmlFile, downloadMarkdownFile } from "../../lib/previewerExport";
import { readFileAsText } from "../../lib/importUtils";
import { AppBar } from "../AppBar";
import { AppMode, ModeSwitch } from "../ModeSwitch";
import { IconButton, MenuItem, MenuSection, Segmented, ThemeSetting } from "../ui/Controls";
import { ConfirmSheet, Sheet } from "../ui/Sheet";

const VIEWS = [
  { value: "write", label: "Write", icon: Pencil },
  { value: "markdown", label: "Markdown", icon: Braces },
  { value: "preview", label: "Preview", icon: Eye }
] as const;

export function PreviewerToolbar({ mode, onModeChange }: { mode: AppMode; onModeChange: (m: AppMode) => void }) {
  const doc = usePreviewerStore((s) => s.doc);
  const view = usePreviewerStore((s) => s.view);
  const setTitle = usePreviewerStore((s) => s.setTitle);
  const setView = usePreviewerStore((s) => s.setView);
  const loadMarkdown = usePreviewerStore((s) => s.loadMarkdown);
  const newDocument = usePreviewerStore((s) => s.newDocument);
  const notify = useNotebookStore((s) => s.notify);

  const [exportOpen, setExportOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmNew, setConfirmNew] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImport = async (file: File) => {
    try {
      const text = await readFileAsText(file);
      loadMarkdown(text, file.name.replace(/\.(md|markdown)$/i, ""));
    } catch {
      notify(`Couldn't read ${file.name}`, "error");
    }
  };

  const runExport = async (kind: "md" | "html" | "copy-md" | "copy-html") => {
    setExportOpen(false);
    if (kind === "md") {
      downloadMarkdownFile(doc.title, doc.markdown);
      notify("Exported .md", "success");
    } else if (kind === "html") {
      downloadHtmlFile(doc.title, markdownToHtml(doc.markdown));
      notify("Exported .html", "success");
    } else {
      const text = kind === "copy-md" ? doc.markdown : markdownToHtml(doc.markdown);
      const ok = await copyToClipboard(text);
      notify(ok ? `${kind === "copy-md" ? "Markdown" : "HTML"} copied` : "Couldn't access the clipboard", ok ? "success" : "error");
    }
  };

  return (
    <>
      <AppBar
        title={doc.title}
        onTitle={setTitle}
        titleLabel="Document title"
        modeSwitch={<ModeSwitch mode={mode} onChange={onModeChange} />}
        subtitle={<span>Markdown · saved on this device</span>}
      >
        <IconButton label="Export" icon={Download} onClick={() => setExportOpen(true)} />
        <IconButton label="Document menu" icon={Ellipsis} onClick={() => setMenuOpen(true)} />
      </AppBar>

      <div className="subbar">
        <Segmented<PreviewerView> label="Document view" value={view} options={[...VIEWS]} onChange={setView} />
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept=".md,.markdown,text/markdown,text/plain"
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void handleImport(file);
          e.target.value = "";
        }}
      />

      <Sheet open={exportOpen} title="Export" onClose={() => setExportOpen(false)}>
        <MenuItem icon={FileText} label="Download Markdown" hint=".md" onClick={() => void runExport("md")} />
        <MenuItem icon={FileText} label="Download web page" hint=".html" onClick={() => void runExport("html")} />
        <MenuItem icon={ClipboardCopy} label="Copy Markdown" onClick={() => void runExport("copy-md")} />
        <MenuItem icon={ClipboardCopy} label="Copy HTML" onClick={() => void runExport("copy-html")} />
      </Sheet>

      <Sheet open={menuOpen} title="Document" onClose={() => setMenuOpen(false)}>
        <MenuSection title="Files">
          <MenuItem
            icon={Upload}
            label="Import Markdown"
            hint=".md file"
            onClick={() => {
              setMenuOpen(false);
              fileInputRef.current?.click();
            }}
          />
        </MenuSection>
        <MenuSection title="Appearance">
          <ThemeSetting />
        </MenuSection>
        <MenuSection title="Document">
          <MenuItem
            icon={FilePlus}
            label="New document"
            hint="Replaces the autosaved document"
            danger
            onClick={() => {
              setMenuOpen(false);
              setConfirmNew(true);
            }}
          />
        </MenuSection>
        <p className="menu-note">Everything you write stays in this browser. Nothing is sent anywhere.</p>
      </Sheet>

      <ConfirmSheet
        open={confirmNew}
        title="Start a new document?"
        message="The current document, including its autosave, will be replaced. Export it first if you want to keep it."
        confirmLabel="Replace"
        onConfirm={newDocument}
        onClose={() => setConfirmNew(false)}
      />
    </>
  );
}
