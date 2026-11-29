import { Code, Plus, Type } from "lucide-react";
import { useNotebookStore } from "../store/notebookStore";
import { CellWrapper } from "./CellWrapper";

export function NotebookView() {
  const cells = useNotebookStore((s) => s.notebook.cells);
  const addCell = useNotebookStore((s) => s.addCell);

  return (
    <main className="app-main">
      <div className="notebook-view">
        {cells.map((cell, idx) => (
          <CellWrapper key={cell.id} cell={cell} index={idx} total={cells.length} />
        ))}
        <div className="add-cell-row">
          <button type="button" className="add-cell" onClick={() => addCell("code")}>
            <Plus size={16} strokeWidth={1.6} aria-hidden="true" />
            <Code size={16} strokeWidth={1.5} aria-hidden="true" />
            Code
          </button>
          <button type="button" className="add-cell" onClick={() => addCell("markdown")}>
            <Plus size={16} strokeWidth={1.6} aria-hidden="true" />
            <Type size={16} strokeWidth={1.5} aria-hidden="true" />
            Text
          </button>
        </div>
      </div>
    </main>
  );
}
