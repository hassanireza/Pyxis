import {
  Bold,
  Braces,
  Code,
  Heading1,
  Heading2,
  Heading3,
  Image as ImageLucide,
  Italic,
  Link as LinkLucide,
  List,
  ListOrdered,
  ListTodo,
  Minus,
  Pilcrow,
  Quote,
  Redo2,
  RemoveFormatting,
  Strikethrough,
  Table,
  Undo2,
  Upload,
  type LucideIcon
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Editor } from "@tiptap/react";
import { Sheet } from "../ui/Sheet";

interface FormatButtonConfig {
  key: string;
  label: string;
  icon: LucideIcon;
  isActive?: (editor: Editor) => boolean;
  isDisabled?: (editor: Editor) => boolean;
  run: (editor: Editor) => void;
}

// Data driven so a new formatting option is a single entry here.
const HISTORY_GROUP: FormatButtonConfig[] = [
  { key: "undo", label: "Undo", icon: Undo2, isDisabled: (e) => !e.can().undo(), run: (e) => e.chain().focus().undo().run() },
  { key: "redo", label: "Redo", icon: Redo2, isDisabled: (e) => !e.can().redo(), run: (e) => e.chain().focus().redo().run() }
];

const BLOCK_GROUP: FormatButtonConfig[] = [
  { key: "p", label: "Paragraph", icon: Pilcrow, isActive: (e) => e.isActive("paragraph"), run: (e) => e.chain().focus().setParagraph().run() },
  { key: "h1", label: "Heading 1", icon: Heading1, isActive: (e) => e.isActive("heading", { level: 1 }), run: (e) => e.chain().focus().toggleHeading({ level: 1 }).run() },
  { key: "h2", label: "Heading 2", icon: Heading2, isActive: (e) => e.isActive("heading", { level: 2 }), run: (e) => e.chain().focus().toggleHeading({ level: 2 }).run() },
  { key: "h3", label: "Heading 3", icon: Heading3, isActive: (e) => e.isActive("heading", { level: 3 }), run: (e) => e.chain().focus().toggleHeading({ level: 3 }).run() }
];

const TEXT_GROUP: FormatButtonConfig[] = [
  { key: "bold", label: "Bold", icon: Bold, isActive: (e) => e.isActive("bold"), run: (e) => e.chain().focus().toggleBold().run() },
  { key: "italic", label: "Italic", icon: Italic, isActive: (e) => e.isActive("italic"), run: (e) => e.chain().focus().toggleItalic().run() },
  { key: "strike", label: "Strikethrough", icon: Strikethrough, isActive: (e) => e.isActive("strike"), run: (e) => e.chain().focus().toggleStrike().run() },
  { key: "code", label: "Inline code", icon: Code, isActive: (e) => e.isActive("code"), run: (e) => e.chain().focus().toggleCode().run() }
];

const LIST_GROUP: FormatButtonConfig[] = [
  { key: "bullet", label: "Bullet list", icon: List, isActive: (e) => e.isActive("bulletList"), run: (e) => e.chain().focus().toggleBulletList().run() },
  { key: "ordered", label: "Numbered list", icon: ListOrdered, isActive: (e) => e.isActive("orderedList"), run: (e) => e.chain().focus().toggleOrderedList().run() },
  { key: "task", label: "Task list", icon: ListTodo, isActive: (e) => e.isActive("taskList"), run: (e) => e.chain().focus().toggleTaskList().run() }
];

const BLOCK_EXTRAS: FormatButtonConfig[] = [
  { key: "quote", label: "Quote", icon: Quote, isActive: (e) => e.isActive("blockquote"), run: (e) => e.chain().focus().toggleBlockquote().run() },
  { key: "codeblock", label: "Code block", icon: Braces, isActive: (e) => e.isActive("codeBlock"), run: (e) => e.chain().focus().toggleCodeBlock().run() },
  { key: "table", label: "Insert table", icon: Table, run: (e) => e.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run() },
  { key: "hr", label: "Horizontal rule", icon: Minus, run: (e) => e.chain().focus().setHorizontalRule().run() },
  { key: "clear", label: "Clear formatting", icon: RemoveFormatting, run: (e) => e.chain().focus().clearNodes().unsetAllMarks().run() }
];

function Group({ editor, buttons }: { editor: Editor; buttons: FormatButtonConfig[] }) {
  return (
    <div className="format-group">
      {buttons.map(({ key, label, icon: Icon, isActive, isDisabled, run }) => {
        const active = isActive?.(editor);
        return (
          <button
            key={key}
            type="button"
            className={`format-btn${active ? " is-active" : ""}`}
            title={label}
            aria-label={label}
            aria-pressed={isActive ? !!active : undefined}
            disabled={isDisabled?.(editor)}
            // Keep the selection and the keyboard: the editor must not lose focus when a button is tapped.
            onPointerDown={(ev) => ev.preventDefault()}
            onMouseDown={(ev) => ev.preventDefault()}
            onClick={() => run(editor)}
          >
            <Icon size={19} strokeWidth={1.5} aria-hidden="true" />
          </button>
        );
      })}
    </div>
  );
}

type PopoverKind = "link" | "image" | null;

export function EditorToolbar({ editor }: { editor: Editor | null }) {
  const [, force] = useState(0);
  const [popover, setPopover] = useState<PopoverKind>(null);
  const [value, setValue] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Tiptap's state does not trigger React renders on its own, so re-render the toolbar whenever the
  // selection or content changes. That keeps the active states live.
  useEffect(() => {
    if (!editor) return;
    const rerender = () => force((n) => n + 1);
    editor.on("selectionUpdate", rerender);
    editor.on("transaction", rerender);
    return () => {
      editor.off("selectionUpdate", rerender);
      editor.off("transaction", rerender);
    };
  }, [editor]);

  if (!editor) return null;

  const openLink = () => {
    setValue((editor.getAttributes("link").href as string | undefined) || "");
    setPopover("link");
  };
  const openImage = () => {
    setValue("");
    setPopover("image");
  };
  const close = () => {
    setPopover(null);
    setValue("");
  };

  const apply = () => {
    const url = value.trim();
    if (popover === "link") {
      if (!url) editor.chain().focus().unsetLink().run();
      else editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
    } else if (url) {
      editor.chain().focus().setImage({ src: url }).run();
    }
    close();
  };

  const onFilePicked = (ev: React.ChangeEvent<HTMLInputElement>) => {
    const file = ev.target.files?.[0];
    ev.target.value = "";
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      editor.chain().focus().setImage({ src: String(reader.result) }).run();
      close();
    };
    reader.readAsDataURL(file);
  };

  const keep = (ev: { preventDefault: () => void }) => ev.preventDefault();

  return (
    <>
      <div className="format-toolbar" role="toolbar" aria-label="Formatting">
        <Group editor={editor} buttons={HISTORY_GROUP} />
        <div className="format-sep" />
        <Group editor={editor} buttons={TEXT_GROUP} />
        <div className="format-sep" />
        <Group editor={editor} buttons={BLOCK_GROUP} />
        <div className="format-sep" />
        <Group editor={editor} buttons={LIST_GROUP} />
        <div className="format-sep" />
        <div className="format-group">
          <button type="button" className={`format-btn${editor.isActive("link") ? " is-active" : ""}`} title="Link" aria-label="Link" onPointerDown={keep} onMouseDown={keep} onClick={openLink}>
            <LinkLucide size={19} strokeWidth={1.5} aria-hidden="true" />
          </button>
          <button type="button" className="format-btn" title="Image" aria-label="Image" onPointerDown={keep} onMouseDown={keep} onClick={openImage}>
            <ImageLucide size={19} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>
        <div className="format-sep" />
        <Group editor={editor} buttons={BLOCK_EXTRAS} />
      </div>

      <Sheet open={popover !== null} title={popover === "link" ? "Link" : "Image"} onClose={close}>
        <form
          className="url-form"
          onSubmit={(e) => {
            e.preventDefault();
            apply();
          }}
        >
          <input
            autoFocus
            className="field"
            type="url"
            inputMode="url"
            autoCapitalize="off"
            autoCorrect="off"
            enterKeyHint="done"
            aria-label={popover === "link" ? "Link address" : "Image address"}
            placeholder={popover === "link" ? "https://example.com" : "https://example.com/image.png"}
            value={value}
            onChange={(e) => setValue(e.target.value)}
          />
          <div className="url-actions">
            {popover === "image" ? (
              <>
                <button type="button" className="btn" onClick={() => fileInputRef.current?.click()}>
                  <Upload size={16} strokeWidth={1.5} aria-hidden="true" />
                  From device
                </button>
                <input ref={fileInputRef} type="file" accept="image/*" hidden onChange={onFilePicked} />
              </>
            ) : null}
            <span className="cell-spacer" />
            <button type="submit" className="btn btn-primary">
              {popover === "link" && !value.trim() ? "Remove link" : "Set"}
            </button>
          </div>
        </form>
      </Sheet>
    </>
  );
}
