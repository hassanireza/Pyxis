import { useEffect, useState } from "react";
import { Toolbar } from "./components/Toolbar";
import { NotebookView } from "./components/NotebookView";
import { NotificationHost } from "./components/NotificationHost";
import { KeyBar } from "./components/KeyBar";
import { PreviewerToolbar } from "./components/previewer/PreviewerToolbar";
import { PreviewerView } from "./components/previewer/PreviewerView";
import { AppMode, BottomNav } from "./components/ModeSwitch";
import { useNotebookStore } from "./store/notebookStore";

const MODE_STORAGE_KEY = "pyxis.appMode.v1";

function loadInitialMode(): AppMode {
  try {
    const stored = localStorage.getItem(MODE_STORAGE_KEY);
    if (stored === "notebook" || stored === "previewer") return stored;
  } catch {
    /* ignore */
  }
  return "notebook";
}

export default function App() {
  const bootKernel = useNotebookStore((s) => s.bootKernel);
  const [mode, setMode] = useState<AppMode>(loadInitialMode);

  useEffect(() => {
    bootKernel();
  }, [bootKernel]);

  useEffect(() => {
    try {
      localStorage.setItem(MODE_STORAGE_KEY, mode);
    } catch {
      /* storage quota or private mode, fail silently */
    }
  }, [mode]);

  return (
    <div className="app-shell">
      {mode === "notebook" ? (
        <>
          <Toolbar mode={mode} onModeChange={setMode} />
          <NotebookView />
        </>
      ) : (
        <>
          <PreviewerToolbar mode={mode} onModeChange={setMode} />
          <PreviewerView />
        </>
      )}
      <KeyBar />
      <BottomNav mode={mode} onChange={setMode} />
      <NotificationHost />
    </div>
  );
}
