import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { EditorView } from "@codemirror/view";
import { tags as t } from "@lezer/highlight";

/**
 * Every colour is a CSS variable from styles/tokens.css, so the dark and light themes need no editor
 * reconfiguration and the editors can never drift away from the rest of the design system.
 */
const theme = EditorView.theme({
  "&": {
    backgroundColor: "transparent",
    color: "var(--text)",
    fontSize: "var(--editor-font-size)"
  },
  "&.cm-focused": { outline: "none" },
  ".cm-scroller": {
    fontFamily: "var(--font-mono)",
    lineHeight: "1.65",
    overscrollBehavior: "contain",
    WebkitOverflowScrolling: "touch"
  },
  ".cm-content": { caretColor: "var(--star)", padding: "10px 0" },
  ".cm-line": { padding: "0 14px 0 4px" },
  ".cm-cursor, .cm-dropCursor": { borderLeftColor: "var(--star)", borderLeftWidth: "2px" },
  "&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, .cm-selectionBackground, .cm-content ::selection": {
    backgroundColor: "var(--selection)"
  },
  ".cm-gutters": { backgroundColor: "transparent", color: "var(--text-4)", border: "none" },
  ".cm-lineNumbers .cm-gutterElement": { padding: "0 8px 0 10px", minWidth: "28px", fontVariantNumeric: "tabular-nums" },
  ".cm-activeLine": { backgroundColor: "var(--bg-hover)" },
  ".cm-activeLineGutter": { backgroundColor: "transparent", color: "var(--text-2)" },
  "&.cm-focused .cm-matchingBracket": { backgroundColor: "var(--star-dim)", outline: "1px solid var(--star-line)" },
  "&.cm-focused .cm-nonmatchingBracket": { backgroundColor: "var(--danger-dim)" },
  ".cm-selectionMatch": { backgroundColor: "var(--accent-dim)" },
  ".cm-placeholder": { color: "var(--text-4)" },
  ".cm-tooltip": {
    backgroundColor: "var(--bg-3)",
    border: "1px solid var(--border-hover)",
    borderRadius: "var(--radius)",
    color: "var(--text)",
    boxShadow: "var(--shadow)",
    fontFamily: "var(--font-mono)"
  },
  ".cm-tooltip.cm-tooltip-autocomplete > ul": { fontFamily: "var(--font-mono)", maxHeight: "30vh", minWidth: "150px" },
  ".cm-tooltip.cm-tooltip-autocomplete > ul > li": {
    padding: "8px 12px",
    minHeight: "36px",
    display: "flex",
    alignItems: "center",
    color: "var(--text-2)"
  },
  ".cm-tooltip.cm-tooltip-autocomplete > ul > li[aria-selected]": { backgroundColor: "var(--bg-selected)", color: "var(--text)" },
  ".cm-completionIcon": { display: "none" },
  ".cm-completionDetail": { color: "var(--text-3)", fontStyle: "normal", marginLeft: "10px" },
  ".cm-completionMatchedText": { textDecoration: "none", color: "var(--star)" }
});

const highlight = HighlightStyle.define([
  { tag: [t.keyword, t.controlKeyword, t.moduleKeyword, t.operatorKeyword, t.definitionKeyword], color: "var(--syn-keyword)" },
  { tag: [t.self, t.special(t.variableName)], color: "var(--syn-keyword)", fontStyle: "italic" },
  { tag: [t.string, t.special(t.string), t.character], color: "var(--syn-string)" },
  { tag: [t.regexp, t.escape], color: "var(--syn-regex)" },
  { tag: [t.number, t.bool, t.null, t.atom], color: "var(--syn-number)" },
  { tag: [t.comment, t.lineComment, t.blockComment, t.docComment], color: "var(--syn-comment)", fontStyle: "italic" },
  { tag: [t.function(t.variableName), t.function(t.propertyName), t.macroName], color: "var(--syn-function)" },
  { tag: [t.className, t.typeName, t.namespace, t.labelName], color: "var(--syn-type)" },
  { tag: [t.propertyName, t.attributeName], color: "var(--syn-property)" },
  { tag: [t.definition(t.variableName), t.definition(t.propertyName)], color: "var(--text)" },
  { tag: t.variableName, color: "var(--text)" },
  { tag: [t.operator, t.derefOperator, t.compareOperator, t.logicOperator, t.arithmeticOperator], color: "var(--syn-operator)" },
  { tag: [t.punctuation, t.separator, t.bracket, t.angleBracket, t.squareBracket, t.paren, t.brace], color: "var(--syn-punct)" },
  { tag: [t.meta, t.processingInstruction, t.documentMeta], color: "var(--syn-meta)" },
  { tag: t.heading, color: "var(--text)", fontWeight: "600" },
  { tag: t.strong, fontWeight: "700" },
  { tag: t.emphasis, fontStyle: "italic" },
  { tag: t.strikethrough, textDecoration: "line-through" },
  { tag: [t.link, t.url], color: "var(--syn-function)", textDecoration: "underline" },
  { tag: t.quote, color: "var(--syn-comment)" },
  { tag: t.invalid, color: "var(--danger)" }
]);

/** Pass to the `extensions` prop together with a language, and set `theme="none"`. */
export const pyxisEditorTheme = [theme, syntaxHighlighting(highlight), EditorView.lineWrapping];
