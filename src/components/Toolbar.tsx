import { Download, Ellipsis, Eraser, FilePlus, Loader, Play, RotateCcw, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { useNotebookStore } from "../store/notebookStore";
import { downloadHtml, downloadIpynb, downloadJson, downloadMarkdown, downloadPy } from "../lib/exportUtils";
import { parseIpynb, parsePynbJson, readFileAsText } from "../lib/importUtils";
import { AppBar } from "./AppBar";
import { AppMode, ModeSwitch } from "./ModeSwitch";
import { IconButton, MenuItem, MenuSection, ThemeSetting } from "./ui/Controls";
import { ConfirmSheet, Sheet } from "./ui/Sheet";

const statusLabel: Record<string, string> = {
  offline: "Kernel offline",
  booting: "Starting kernel",
  idle: "Kernel ready",
  busy: "Running",
  error: "Kernel error"
};

const EXPORTS = [
  { label: "Jupyter notebook", hint: ".ipynb", run: downloadIpynb },
  { label: "Python script", hint: ".py, percent format", run: downloadPy },
  { label: "Markdown", hint: ".md", run: downloadMarkdown },
  { label: "Web page", hint: ".html, standalone", run: downloadHtml },
  { label: "Raw state", hint: ".json", run: downloadJson }
] as const;

export function Toolbar({ mode, onModeChange }: { mode: AppMode; onModeChange: (m: AppMode) => void }) {
  const notebook = useNotebookStore((s) => s.notebook);
  const kernelStatus = useNotebookStore((s) => s.kernelStatus);
  const bootKernel = useNotebookStore((s) => s.bootKernel);
  const restartKernel = useNotebookStore((s) => s.restartKernel);
  const runAll = useNotebookStore((s) => s.runAll);
  const clearAllOutputs = useNotebookStore((s) => s.clearAllOutputs);
  const setTitle = useNotebookStore((s) => s.setTitle);
  const loadNotebook = useNotebookStore((s) => s.loadNotebook);
  const newNotebook = useNotebookStore((s) => s.newNotebook);
  const notify = useNotebookStore((s) => s.notify);

  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmNew, setConfirmNew] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const down = kernelStatus === "offline" || kernelStatus === "error";
  const working = kernelStatus === "booting" || kernelStatus === "busy";

  const handleImport = async (file: File) => {
    try {
      const text = await readFileAsText(file);
      const nb = file.name.endsWith(".ipynb") ? parseIpynb(text) : parsePynbJson(text);
      loadNotebook(nb);
      notify(`Imported ${file.name}`, "success");
    } catch {
      notify(`Couldn't read ${file.name}`, "error");
    }
  };

  const close = () => setMenuOpen(false);

  return (
    <>
      <AppBar
        title={notebook.meta.title}
        onTitle={setTitle}
        titleLabel="Notebook title"
        modeSwitch={<ModeSwitch mode={mode} onChange={onModeChange} />}
        subtitle={
          <span className={`kernel-status ${kernelStatus}`}>
            <span className="dot" aria-hidden="true" />
            {statusLabel[kernelStatus]}
          </span>
        }
      >
        <button
          type="button"
          className="btn btn-primary"
          disabled={working}
          onClick={() => (down ? bootKernel() : void runAll())}
          aria-label={down ? "Start kernel" : "Run all cells"}
        >
          {working ? <Loader size={16} strokeWidth={1.6} className="spin" aria-hidden="true" /> : <Play size={15} strokeWidth={1.6} fill="currentColor" aria-hidden="true" />}
          <span className="label">{kernelStatus === "booting" ? "Starting" : kernelStatus === "busy" ? "Running" : down ? "Start" : "Run all"}</span>
        </button>
        <IconButton label="Notebook menu" icon={Ellipsis} onClick={() => setMenuOpen(true)} />
      </AppBar>

      <input
        ref={fileInputRef}
        type="file"
        accept=".ipynb,.json"
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void handleImport(file);
          e.target.value = "";
        }}
      />

      <Sheet open={menuOpen} title="Notebook" onClose={close}>
        <MenuSection title="Kernel">
          <MenuItem
            icon={Eraser}
            label="Clear all outputs"
            onClick={() => {
              close();
              clearAllOutputs();
            }}
          />
          <MenuItem
            icon={RotateCcw}
            label="Restart kernel"
            hint="Reboots Python and clears every output"
            onClick={() => {
              close();
              restartKernel();
            }}
          />
        </MenuSection>
        <MenuSection title="Files">
          <MenuItem
            icon={Upload}
            label="Import"
            hint=".ipynb or .json"
            onClick={() => {
              close();
              fileInputRef.current?.click();
            }}
          />
          {EXPORTS.map(({ label, hint, run }) => (
            <MenuItem
              key={label}
              icon={Download}
              label={`Export ${label}`}
              hint={hint}
              onClick={() => {
                close();
                run(notebook);
                notify(`Exported ${hint.split(",")[0]}`, "success");
              }}
            />
          ))}
        </MenuSection>
        <MenuSection title="Appearance">
          <ThemeSetting />
        </MenuSection>
        <MenuSection title="Notebook">
          <MenuItem
            icon={FilePlus}
            label="New notebook"
            hint="Replaces the autosaved notebook"
            danger
            onClick={() => {
              close();
              setConfirmNew(true);
            }}
          />
        </MenuSection>
        <p className="menu-note">Pyxis runs Python in your browser with Pyodide. No server, and nothing leaves this device.</p>
      </Sheet>

      <ConfirmSheet
        open={confirmNew}
        title="Start a new notebook?"
        message="The current notebook, including its autosave, will be replaced. Export it first if you want to keep it."
        confirmLabel="Replace"
        onConfirm={newNotebook}
        onClose={() => setConfirmNew(false)}
      />
    </>
  );
}
