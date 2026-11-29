import { ArrowDown, ArrowUp, Code, Copy, Eraser, Trash2, Type } from "lucide-react";
import { useState } from "react";
import { Cell as CellModel } from "../types";
import { useNotebookStore } from "../store/notebookStore";
import { CodeCell } from "./CodeCell";
import { MarkdownCell } from "./MarkdownCell";
import { MenuItem } from "./ui/Controls";
import { Sheet } from "./ui/Sheet";

export function CellWrapper({ cell, index, total }: { cell: CellModel; index: number; total: number }) {
  const deleteCell = useNotebookStore((s) => s.deleteCell);
  const duplicateCell = useNotebookStore((s) => s.duplicateCell);
  const moveCell = useNotebookStore((s) => s.moveCell);
  const addCell = useNotebookStore((s) => s.addCell);
  const clearOutputs = useNotebookStore((s) => s.clearOutputs);
  const [actionsOpen, setActionsOpen] = useState(false);

  const number = String(index + 1).padStart(2, "0");
  const close = () => setActionsOpen(false);
  const act = (fn: () => void) => () => {
    close();
    fn();
  };

  return (
    <>
      {cell.type === "code" ? (
        <CodeCell cell={cell} number={number} onMore={() => setActionsOpen(true)} />
      ) : (
        <MarkdownCell cell={cell} number={number} onMore={() => setActionsOpen(true)} />
      )}

      <Sheet open={actionsOpen} title={`Cell ${number} · ${cell.type === "code" ? "Python" : "Text"}`} onClose={close}>
        <MenuItem icon={ArrowUp} label="Move up" disabled={index === 0} onClick={act(() => moveCell(cell.id, "up"))} />
        <MenuItem icon={ArrowDown} label="Move down" disabled={index === total - 1} onClick={act(() => moveCell(cell.id, "down"))} />
        <MenuItem icon={Copy} label="Duplicate" onClick={act(() => duplicateCell(cell.id))} />
        {cell.type === "code" ? <MenuItem icon={Eraser} label="Clear output" onClick={act(() => clearOutputs(cell.id))} /> : null}
        <MenuItem icon={Code} label="Add code cell below" onClick={act(() => void addCell("code", cell.id))} />
        <MenuItem icon={Type} label="Add text cell below" onClick={act(() => void addCell("markdown", cell.id))} />
        <MenuItem icon={Trash2} label="Delete cell" danger onClick={act(() => deleteCell(cell.id))} />
      </Sheet>
    </>
  );
}
